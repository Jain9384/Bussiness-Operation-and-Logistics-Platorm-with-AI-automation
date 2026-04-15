const logger = require('../utils/logger');

/**
 * External Factor Service (Simulation)
 * 
 * Since we don't have real-time subscriptions to weather/market APIs,
 * this service simulates realistic external factors that impact logistics.
 */
class ExternalFactorService {
    constructor() {
        this.regions = ['North', 'South', 'East', 'West', 'Central'];
        this.marketSegments = ['Consumer Electronics', 'Fashion', 'Home & Garden', 'Automotive'];
    }

    /**
     * Get combined external impact factor for a product
     * Returns a multiplier (e.g., 1.1 = +10% demand/risk, 0.9 = -10%)
     */
    async getExternalImpact(product, location = 'Central') {
        try {
            const weather = await this.getCurrentWeather(location);
            const market = await this.getMarketTrend(product.category || 'General');
            const economic = await this.getEconomicIndicators();

            let demandImpact = 1.0;
            let deliveryDelayHours = 0;

            // Weather Impact
            if (weather.condition === 'Stormy') {
                deliveryDelayHours += 24;
                demandImpact *= 1.05; // Pantry loading
            } else if (weather.condition === 'Snow') {
                deliveryDelayHours += 48;
                demandImpact *= 1.10;
            }

            // Market Impact
            if (market.trend === 'Booming') {
                demandImpact *= 1.25;
            } else if (market.trend === 'Sluggish') {
                demandImpact *= 0.85;
            }

            // Economic Impact (Inflation reduces spending)
            if (economic.inflation > 5.0) {
                demandImpact *= 0.95;
            }

            return {
                demandMultiplier: parseFloat(demandImpact.toFixed(2)),
                deliveryDelayHours: deliveryDelayHours,
                factors: {
                    weather: weather,
                    market: market,
                    economic: economic
                }
            };
        } catch (error) {
            logger.error('Error getting external impact:', error);
            return {
                demandMultiplier: 1.0,
                deliveryDelayHours: 0,
                factors: {}
            };
        }
    }

    /**
     * Simulate current weather conditions
     */
    async getCurrentWeather(region) {
        // Deterministic simulation based on date/hash to keep it consistent for demos
        const dateHash = new Date().getDate() + region.length;
        const conditions = ['Clear', 'Cloudy', 'Rain', 'Stormy', 'Snow', 'Clear', 'Clear'];

        return {
            region: region,
            condition: conditions[dateHash % conditions.length],
            temperature: 20 + (Math.sin(dateHash) * 10),
            severity: conditions[dateHash % conditions.length] === 'Stormy' ? 'High' : 'Low'
        };
    }

    /**
     * Simulate market trends for a category
     */
    async getMarketTrend(category) {
        const trends = ['Stable', 'Growing', 'Booming', 'Declining', 'Sluggish'];
        const hash = category.length + new Date().getMonth();

        return {
            category: category,
            trend: trends[hash % trends.length],
            sentiment_score: (Math.random() * 10).toFixed(1)
        };
    }

    /**
     * Simulate economic indicators
     */
    async getEconomicIndicators() {
        return {
            inflation: 3.5 + (Math.random() * 2), // 3.5% - 5.5%
            fuel_price_index: 100 + (Math.random() * 20),
            currency_strength: 'Stable'
        };
    }
}

module.exports = new ExternalFactorService();
