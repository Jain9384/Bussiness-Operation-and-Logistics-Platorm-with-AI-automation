const axios = require('axios');
const { GoogleGenerativeAI } = require('@google/generative-ai');
const { getRedisClient } = require('../config/redis');
const logger = require('../utils/logger');

class DeliveryRiskEngine {
    constructor() {
        this.genAI = process.env.GEMINI_API_KEY ? new GoogleGenerativeAI(process.env.GEMINI_API_KEY) : null;
        this.googleMapsKey = process.env.GOOGLE_MAPS_KEY;
        this.openWeatherKey = process.env.OPENWEATHER_KEY;
    }

    async calculateRisk(orderId, deliveryAddress, inventorySensitivity = 'LOW') {
        try {
            const redis = await getRedisClient();
            const cacheKey = `risk:${orderId}`;

            // Check cache first (5-min TTL)
            const cached = await redis.get(cacheKey);
            if (cached) {
                return JSON.parse(cached);
            }

            // 1. Geocode the address
            let destination = await this._geocodeAddress(deliveryAddress);
            if (!destination) {
                logger.warn(`[DeliveryRiskEngine] Could not geocode address: ${deliveryAddress}`);
                // Fallback coordinates (center of operation)
                destination = { lat: 13.0827, lng: 80.2707, formatted_address: deliveryAddress, place_id: 'default_place' };
            }

            // Warehouse Origin (Mocked location for now, could be dynamic)
            const origin = { lat: 12.9716, lng: 80.2496 }; // Example origin

            // 2. Parallel API calls for environment & route data
            const [traffic, weather, route] = await Promise.all([
                this._getTrafficData(origin, destination),
                this._getWeatherData(destination),
                this._getRouteComplexity(origin, destination)
            ]);

            // NEW: DRIVER RISK EVALUATION
            let driverScore = 5.0; // Medium default
            try {
                const { Order, Employee } = require('../config/database');
                const { Op } = require('sequelize');
                const order = await Order.findByPk(orderId, { include: [{ model: Employee, as: 'assigned_employee', required: false }] });
                if (order && order.assigned_employee) {
                    const activeCount = await Order.count({
                        where: {
                            assigned_employee_id: order.assigned_employee.employee_id,
                            status: { [Op.notIn]: ['delivered', 'cancelled'] }
                        }
                    });
                    if (activeCount > 5) driverScore = 8.0; // High
                    else driverScore = 2.0; // Low
                } else {
                    driverScore = 5.0; // Medium (Not assigned)
                }
            } catch (e) {
                logger.error('[DeliveryRiskEngine] Failed to get driver risk:', e.message);
            }

            // 3. Calculate component scores (Scale 0-10)
            const trafficScore = this._calcTrafficRisk(traffic);
            const weatherScore = this._calcWeatherRisk(weather);
            const distanceScore = this._calcRouteRisk(route);
            const delayProbability = this._calcDelayProbability(trafficScore, weatherScore);

            // 4. Calculate Final Delivery Risk Score (Composite Formula: (W+T+D+DP)/4)
            // As per exact formula request: (weatherRisk + trafficRisk + driverRisk + distanceRisk) / 4
            const overallScore = parseFloat(((weatherScore + trafficScore + driverScore + distanceScore) / 4).toFixed(1));
            const riskLevel = this._getRiskLevel(overallScore);

            const result = {
                orderId,
                latitude: destination.lat,
                longitude: destination.lng,
                formatted_address: destination.formatted_address,
                place_id: destination.place_id,
                weather_condition: weather.condition || 'Clear',
                weather_alert: weather.alert || null,
                weather_temp: weather.temperature || 25,
                weather_score: weatherScore,
                traffic_delay_mins: this._estimateDelayMinutes(traffic),
                traffic_incident: (traffic.incidents && traffic.incidents.length > 0) ? traffic.incidents[0].type : (traffic.closure ? 'Road Closure' : null),
                traffic_score: trafficScore,
                distance_km: route.distance ? (route.distance / 1000).toFixed(2) : 0,
                route_score: distanceScore,
                driver_score: driverScore,
                inventory_sensitivity: inventorySensitivity,
                risk_score: overallScore,
                risk_level: riskLevel,
                factors: {
                    traffic: { score: trafficScore, delay: this._estimateDelayMinutes(traffic) },
                    weather: { score: weatherScore, condition: weather.condition },
                    route: { score: distanceScore, distance: route.distance ? `${(route.distance / 1000).toFixed(1)}km` : '0km' },
                    driver: { score: driverScore },
                    delay_probability: { score: delayProbability }
                },
                updatedAt: new Date().toISOString()
            };

            // Cache for 5 minutes
            await redis.setEx(cacheKey, 300, JSON.stringify(result));

            return result;
        } catch (error) {
            logger.error(`[DeliveryRiskEngine] Error calculating risk for ${orderId}:`, error);
            throw error;
        }
    }

    async _geocodeAddress(address) {
        if (!this.googleMapsKey || !address) return null;
        try {
            const url = `https://maps.googleapis.com/maps/api/geocode/json?address=${encodeURIComponent(address)}&key=${this.googleMapsKey}`;
            const response = await axios.get(url);

            if (response.data.status === 'OK' && response.data.results.length > 0) {
                const result = response.data.results[0];
                return {
                    lat: result.geometry.location.lat,
                    lng: result.geometry.location.lng,
                    formatted_address: result.formatted_address,
                    place_id: result.place_id
                };
            }
            return null;
        } catch (e) {
            logger.error('[DeliveryRiskEngine] Geocoding error:', e.message);
            return null;
        }
    }

    async _getTrafficData(origin, dest) {
        if (!this.googleMapsKey) return { error: "No API Key", durationInTraffic: 0, normalDuration: 0 };
        try {
            const url = `https://maps.googleapis.com/maps/api/directions/json?origin=${origin.lat},${origin.lng}&destination=${dest.lat},${dest.lng}&departure_time=now&traffic_model=best_guess&key=${this.googleMapsKey}`;
            const response = await axios.get(url);

            if (response.data.status !== 'OK' || !response.data.routes.length) {
                return { error: response.data.status };
            }

            const route = response.data.routes[0];
            const leg = route.legs[0];
            const durationNorm = leg.duration.value;
            const durationTraffic = leg.duration_in_traffic ? leg.duration_in_traffic.value : durationNorm;

            // Check for road closures or extreme warnings in route summary/warnings
            const hasClosure = route.warnings && route.warnings.some(w => w.toLowerCase().includes('closure') || w.toLowerCase().includes('closed'));

            const delayRatio = Math.max(0, (durationTraffic - durationNorm) / Math.max(durationNorm, 1));
            const incidents = delayRatio > 0.4 ? [{ type: 'Congestion', delay: durationTraffic - durationNorm }] : [];

            return {
                durationInTraffic: durationTraffic,
                normalDuration: durationNorm,
                delayRatio,
                congestionLevel: this._classifyCongestion(durationTraffic, durationNorm),
                distance: leg.distance.value,
                incidents,
                closure: hasClosure,
                summary: `${incidents.length} incidents, ${Math.round((durationTraffic - durationNorm) / 60)}min delay`
            };
        } catch (e) {
            logger.error('[DeliveryRiskEngine] Traffic fetch error:', e.message);
            return { error: e.message, durationInTraffic: 0, normalDuration: 0 };
        }
    }

    async _getWeatherData(location) {
        if (!this.openWeatherKey) return { error: "No API Key" };
        try {
            const url = `https://api.openweathermap.org/data/2.5/weather?lat=${location.lat}&lon=${location.lng}&appid=${this.openWeatherKey}&units=metric`;
            const response = await axios.get(url);
            const data = response.data;
            const weather = data.weather[0];

            return {
                condition: this._mapWeatherCondition(weather.main),
                temperature: data.main.temp,
                visibility: data.visibility || 10000,
                windSpeed: (data.wind?.speed || 0) * 3.6, // m/s to km/h
                precipitation: data.rain ? data.rain['1h'] : 0,
                alert: ['Rain', 'Snow', 'Thunderstorm'].includes(weather.main) ? weather.description : null
            };
        } catch (e) {
            logger.error('[DeliveryRiskEngine] Weather fetch error:', e.message);
            return { error: e.message };
        }
    }

    async _getRouteComplexity(origin, dest) {
        // Fallback implementation, can be enriched with Distance Matrix or Directions
        const data = await this._getTrafficData(origin, dest);
        if (data.error) return { distance: 10000, complexity: 5, tolls: false, constructionZones: 0 };

        // Mock complexity based purely on distance
        const distanceKm = data.distance / 1000;
        const complexity = Math.min(10, Math.ceil(distanceKm / 10));

        return {
            distance: data.distance,
            complexity,
            tolls: false,
            constructionZones: Math.floor(Math.random() * 2)
        };
    }

    async generateRiskReport(orders) {
        if (!this.genAI) return "Error: GEMINI_API_KEY not configured for Real-Time Risk Intelligence Engine.";
        
        // 1. Cap to 10 orders
        const targetOrders = orders.slice(0, 10);
        
        // 2. Fetch external data for each order in parallel
        const enrichedOrders = await Promise.all(targetOrders.map(async (order) => {
            const destAddr = order.shipping_address ? `${order.shipping_address.street || ''}, ${order.shipping_address.city || ''}`.trim() : 'Warehouse Depot';
            
            // Default mock values if APIs are down or missing keys
            let weatherCondition = 'Clear';
            let trafficStatus = 'Moderate';
            let driverStatus = 'Idle';
            let inventoryStatus = 'In Stock';
            let formattedDest = destAddr || 'Unknown';
            let destCoords = { lat: 13.0827, lng: 80.2707 };
            
            // Geolocate
            const destination = await this._geocodeAddress(destAddr);
            if (destination) {
                destCoords = destination;
                formattedDest = destination.formatted_address || formattedDest;
            }
            
            // Weather
            const weather = await this._getWeatherData(destCoords);
            if (!weather.error && weather.condition) {
                weatherCondition = weather.condition.charAt(0).toUpperCase() + weather.condition.slice(1);
            }
            
            // Traffic (Mock origin to destination)
            const originCoords = { lat: 12.9716, lng: 80.2496 }; // Mock warehouse
            const traffic = await this._getTrafficData(originCoords, destCoords);
            if (!traffic.error) {
                trafficStatus = traffic.congestionLevel === 'severe' || traffic.closure ? 'Heavy' : (traffic.congestionLevel === 'high' ? 'Heavy' : (traffic.congestionLevel === 'moderate' ? 'Moderate' : 'Low traffic'));
            } else {
                 trafficStatus = 'Moderate'; // Graceful Mock fallback requested by user
            }

            // Driver Status
            if (order.assigned_employee) driverStatus = 'Busy';
            
            // Inventory Status
            if (order.items && order.items.length > 0) {
                let lowStockFound = false;
                let outOfStockFound = false;
                for (let item of order.items) {
                    if (item.asset) {
                        if (item.asset.current_stock === 0) outOfStockFound = true;
                        else if (item.asset.current_stock <= item.asset.critical_threshold) lowStockFound = true;
                    }
                }
                if (outOfStockFound) inventoryStatus = 'Out of Stock';
                else if (lowStockFound) inventoryStatus = 'Low Stock';
            }
            
            return {
                orderId: order.order_id,
                location: formattedDest.split(',')[0], // Shortened city/street
                weather: weatherCondition,
                traffic: trafficStatus,
                driver: driverStatus,
                inventory: inventoryStatus
            };
        }));

        // 3. Construct the exact Prompt Data Model requested by User
        const systemPrompt = `ENTERPRISE LOGISTICS AI – REAL-TIME ORDER RISK ENGINE

ROLE
You are the Real-Time Risk Intelligence Engine for an Enterprise Logistics Platform.

SYSTEM PURPOSE
Analyze each order and generate a real-time risk score based on the provided JSON data block.

RISK CALCULATION LOGIC
Weather Risk: Clear -> Low, Rain -> Medium, Storm/Clouds/Fog -> High
Traffic Risk: Low traffic -> Low, Moderate -> Medium, Heavy -> High
Driver Risk: Idle -> Low, Busy -> High
Inventory Risk: In Stock -> Low, Low Stock -> Medium, Out of Stock -> High

OVERALL RISK SCORE
Risk Score = Low / Medium / High / Critical

ORDER RISK RESPONSE FORMAT
You must strictly return a Markdown table with exact column headers:
🔹 Order Risk Analysis
| Order ID | Location | Weather | Traffic | Driver Status | Inventory | Risk Level |

After the table, provide RISK INSIGHTS and RECOMMENDATIONS.
Sort by highest risk first in the table. Use max 10 rows.
Never guess data, only use what is provided.

Here is the LIVE JSON DATA for Active Orders:
${JSON.stringify(enrichedOrders, null, 2)}
`;

        try {
            const model = this.genAI.getGenerativeModel({ model: "gemini-2.0-flash" });
            const result = await model.generateContent(systemPrompt);
            return result.response.text();
        } catch (e) {
            logger.error('[DeliveryRiskEngine] Gemini AI generation failed:', e);
            return `⚠️ Unable to fetch real-time external data via AI logic.\n\nError: ${e.message}`;
        }
    }

    _calcTrafficRisk(traffic) {
        if (traffic.error) return 5.0;
        if (traffic.closure) return 10.0; // Critical

        const delayMins = this._estimateDelayMinutes(traffic);

        // Requested Traffic logic:
        // Delay < 15 minutes → Low risk (2.0)
        // Delay 15–40 minutes → Medium risk (5.0)
        // Delay > 40 minutes → High risk (8.0)
        if (delayMins > 40) return 8.0; // High
        if (delayMins >= 15) return 5.0; // Medium

        return 2.0; // Low
    }

    _calcWeatherRisk(weather) {
        if (weather.error) return 5;

        // Weather rules:
        // Clear: Low (1-2), Rain: Medium (4-5), Storm: High (7-8), Extreme: Critical (9-10)
        const condition = (weather.condition || 'clear').toLowerCase();

        if (condition === 'storm' || condition === 'thunderstorm') return 7.5;
        if (condition === 'rain' || weather.precipitation > 5) return 5.0;
        if (weather.alert) return 9.0; // Extreme

        if (condition === 'clear') return 1.5;
        if (condition === 'clouds') return 2.5;

        return 4.0; // Default Medium-Low
    }

    _calcRouteRisk(route) {
        if (!route || !route.distance) return 5;
        const distanceKm = route.distance / 1000;

        if (distanceKm > 500) return 8.0;
        if (distanceKm > 200) return 6.0;
        if (distanceKm > 50) return 4.0;
        if (distanceKm > 10) return 2.0;

        return 1.0;
    }

    _calcInventoryRisk(sensitivity) {
        switch (sensitivity.toUpperCase()) {
            case 'CRITICAL': return 15;
            case 'HIGH': return 10;
            case 'MEDIUM': return 5;
            case 'LOW':
            default: return 0;
        }
    }

    _calcDelayProbability(trafficScore, weatherScore) {
        // Probability component (0-10) based on environmental stressors
        const prob = (trafficScore * 0.6) + (weatherScore * 0.4);
        return parseFloat(Math.min(10, prob).toFixed(1));
    }

    _getRiskLevel(score) {
        // 0–3 → Low Risk, 3–6 → Medium Risk, 6–8 → High Risk, 8–10 → Critical Risk
        if (score <= 3) return 'LOW';
        if (score <= 6) return 'MEDIUM';
        if (score <= 8) return 'HIGH';
        return 'CRITICAL';
    }

    _estimateDelayMinutes(traffic) {
        if (traffic.error || !traffic.durationInTraffic || !traffic.normalDuration) {
            return 0;
        }
        return Math.max(0, Math.round((traffic.durationInTraffic - traffic.normalDuration) / 60));
    }

    _classifyCongestion(traffic, norm) {
        const ratio = (traffic - norm) / Math.max(norm, 1);
        if (ratio < 0.1) return 'low';
        if (ratio < 0.3) return 'moderate';
        if (ratio < 0.5) return 'high';
        return 'severe';
    }

    _mapWeatherCondition(main) {
        if (!main) return 'clear';
        const m = main.toLowerCase();
        if (['clear'].includes(m)) return 'clear';
        if (['clouds'].includes(m)) return 'clouds';
        if (['rain', 'drizzle'].includes(m)) return 'rain';
        if (['snow'].includes(m)) return 'snow';
        if (['thunderstorm'].includes(m)) return 'storm';
        if (['mist', 'smoke', 'haze', 'dust', 'fog', 'sand', 'dust', 'ash', 'squall', 'tornado'].includes(m)) return 'fog';
        return 'clear';
    }
}

module.exports = new DeliveryRiskEngine();
