/**
 * Google Maps API Service Connector
 * Provides routing, distance matrix, and traffic analysis.
 * Features a realistic mock fallback if API key is not provided.
 */
const axios = require('axios');

class GoogleMapsService {
    constructor() {
        this.apiKey = process.env.GOOGLE_MAPS_KEY;
        this.baseUrl = 'https://maps.googleapis.com/maps/api';
    }

    /**
     * Get route and traffic data between origin and destination
     */
    async getTrafficRisk(origin, destination) {
        if (!this.apiKey) {
            return this._generateMockTrafficRisk(origin, destination);
        }

        try {
            const response = await axios.get(`${this.baseUrl}/directions/json`, {
                params: {
                    origin,
                    destination,
                    departure_time: 'now',
                    traffic_model: 'best_guess',
                    key: this.apiKey
                }
            });

            if (response.data.status !== 'OK') {
                console.warn('Google Maps API Error:', response.data.status);
                return this._generateMockTrafficRisk(origin, destination);
            }

            const route = response.data.routes[0];
            const leg = route.legs[0];

            // If duration in traffic is > 30% longer than normal duration, flag risk
            const normalSeconds = leg.duration.value;
            const trafficSeconds = leg.duration_in_traffic ? leg.duration_in_traffic.value : normalSeconds;

            const delayRatio = trafficSeconds / normalSeconds;

            let riskLevel = 'LOW';
            let score = 2;
            let incident = null;

            if (delayRatio > 1.3) {
                riskLevel = 'MEDIUM';
                score = 5;
                incident = 'Moderate Congestion';
            }
            if (delayRatio > 1.6) {
                riskLevel = 'HIGH';
                score = 8;
                incident = 'Heavy Traffic / Accident';
            }

            return {
                origin: leg.start_address,
                destination: leg.end_address,
                normalDuration: leg.duration.text,
                trafficDuration: leg.duration_in_traffic ? leg.duration_in_traffic.text : leg.duration.text,
                delayRatio: parseFloat(delayRatio.toFixed(2)),
                riskLevel,
                score,
                incident
            };

        } catch (error) {
            console.error('Google Maps API Connection Failed:', error.message);
            return this._generateMockTrafficRisk(origin, destination);
        }
    }

    _generateMockTrafficRisk(origin, destination) {
        // Randomly simulate traffic conditions for dynamic testing
        const rand = Math.random();
        let riskLevel = 'LOW';
        let score = 2;
        let trafficDuration = "45 mins";
        let normalDuration = "42 mins";
        let incident = null;

        if (rand > 0.85) { // 15% chance of severe traffic
            riskLevel = 'CRITICAL';
            score = 9;
            trafficDuration = "2 hours 15 mins";
            incident = "Major Accident on Route 42 - Highway Closed";
        } else if (rand > 0.6) { // 25% chance of moderate traffic
            riskLevel = 'MEDIUM';
            score = 5;
            trafficDuration = "1 hour 10 mins";
            incident = "Construction Delays";
        }

        return {
            origin: origin || "Warehouse A",
            destination: destination || "Customer Location B",
            normalDuration,
            trafficDuration,
            delayRatio: score >= 5 ? 1.5 : 1.0,
            riskLevel,
            score,
            incident,
            _mocked: true
        };
    }
}

module.exports = new GoogleMapsService();
