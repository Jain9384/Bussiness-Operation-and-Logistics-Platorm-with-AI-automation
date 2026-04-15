/**
 * Market Data API Service Connector
 * Provides supplier financial health and macroeconomic indicators.
 * Features a realistic mock fallback if API keys are not provided.
 */
const axios = require('axios');

class MarketDataService {
    constructor() {
        // Yahoo Finance / Alpha Vantage or similar could go here
        this.financeApiKey = process.env.FINANCE_API_KEY;
        this.worldBankBaseUrl = 'http://api.worldbank.org/v2/country';
    }

    async getEconomicRisk(supplierCountries = ['CHN', 'USA', 'DEU']) {
        try {
            // World Bank API is free/unauthenticated for basic indicators
            // We'll fetch GDP growth or trade data as a proxy for economic stability
            // e.g., Indicator NY.GDP.MKTP.KD.ZG (GDP growth)

            let avgGrowth = 0;
            let fetched = 0;

            for (const country of supplierCountries) {
                const url = `${this.worldBankBaseUrl}/${country}/indicator/NY.GDP.MKTP.KD.ZG?format=json&date=2023`;
                const response = await axios.get(url, { timeout: 3000 });
                if (response.data && response.data[1] && response.data[1][0]) {
                    avgGrowth += response.data[1][0].value || 2.0;
                    fetched++;
                }
            }

            avgGrowth = fetched > 0 ? avgGrowth / fetched : 2.0;

            let riskLevel = 'LOW';
            let score = 2;
            let description = 'Stable economic conditions in supply chain routing.';

            if (avgGrowth < 0) {
                riskLevel = 'HIGH';
                score = 8;
                description = 'Economic contraction detected in supplier regions. High risk of supply chain disruption.';
            } else if (avgGrowth < 1.5) {
                riskLevel = 'MEDIUM';
                score = 5;
                description = 'Slowed economic growth. Moderate risk of supply chain delays.';
            }

            return {
                countries: supplierCountries,
                avgGdpGrowth: avgGrowth.toFixed(2),
                riskLevel,
                score,
                description
            };

        } catch (error) {
            console.error('World Bank API Connection Failed:', error.message);
            return this._generateMockEconomicRisk(supplierCountries);
        }
    }

    async getSupplierHealth(tickers = ['AAPL', 'MSFT', 'TSM']) {
        if (!this.financeApiKey) {
            return this._generateMockSupplierHealth(tickers);
        }

        try {
            // Placeholder for real Finance API (e.g., Alpha Vantage)
            // As they require specific subscription, we'll default to mock for safety 
            // unless a key is explicitly provided and uniquely handled here.
            return this._generateMockSupplierHealth(tickers);
        } catch (error) {
            console.error('Finance API Connection Failed:', error.message);
            return this._generateMockSupplierHealth(tickers);
        }
    }

    _generateMockEconomicRisk(supplierCountries) {
        const rand = Math.random();
        let riskLevel = 'LOW';
        let score = 2;
        let avgGdpGrowth = 2.5;
        let description = 'Stable economic conditions in supply chain routing.';

        if (rand > 0.85) {
            riskLevel = 'HIGH';
            score = 8;
            avgGdpGrowth = -1.2;
            description = 'Trade embargo risks and severe economic contraction detected in key supplier region (CHN).';
        } else if (rand > 0.6) {
            riskLevel = 'MEDIUM';
            score = 5;
            avgGdpGrowth = 0.8;
            description = 'Port strikes and moderate inflation in supplier regions causing delays.';
        }

        return {
            countries: supplierCountries || ['CHN', 'USA'],
            avgGdpGrowth: avgGdpGrowth.toFixed(2),
            riskLevel,
            score,
            description,
            _mocked: true
        };
    }

    _generateMockSupplierHealth(tickers) {
        const results = [];
        for (const ticker of tickers) {
            const rand = Math.random();
            let risk = 0.2; // 0 to 1
            let trend = 'Stable';

            if (rand > 0.9) {
                risk = 0.9;
                trend = 'Critical Financial Distress';
            } else if (rand > 0.7) {
                risk = 0.6;
                trend = 'Downward Trend / Earnings Miss';
            }

            results.push({
                ticker,
                financialRisk: risk,
                healthTrend: trend,
                _mocked: true
            });
        }
        return results;
    }
}

module.exports = new MarketDataService();
