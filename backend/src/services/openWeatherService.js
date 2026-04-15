/**
 * OpenWeather API Service Connector
 * Provides climate data and severe weather alerts.
 * Features a realistic mock fallback if API key is not provided.
 */
const axios = require('axios');

class OpenWeatherService {
    constructor() {
        this.apiKey = process.env.OPENWEATHER_KEY;
        this.baseUrl = 'https://api.openweathermap.org/data/2.5';
    }

    async getWeatherRisk(locationStr) {
        if (!this.apiKey) {
            return this._generateMockWeatherRisk(locationStr);
        }

        try {
            // First get coordinates via Geocoding API (or assume locationStr is city)
            const response = await axios.get(`${this.baseUrl}/weather`, {
                params: {
                    q: locationStr,
                    appid: this.apiKey,
                    units: 'metric'
                }
            });

            const data = response.data;
            const weather = data.weather[0].main.toLowerCase();

            let riskLevel = 'LOW';
            let score = 1;
            let alert = null;

            if (['thunderstorm', 'tornado', 'squall'].includes(weather)) {
                riskLevel = 'CRITICAL';
                score = 10;
                alert = `Severe ${data.weather[0].description}`;
            } else if (['snow', 'heavy rain', 'storm'].includes(weather)) {
                riskLevel = 'HIGH';
                score = 7;
                alert = `Hazardous driving conditions due to ${data.weather[0].description}`;
            } else if (['rain', 'drizzle'].includes(weather)) {
                riskLevel = 'MEDIUM';
                score = 4;
            }

            return {
                location: data.name,
                temp: data.main.temp,
                condition: data.weather[0].main,
                description: data.weather[0].description,
                windSpeed: data.wind.speed,
                riskLevel,
                score,
                alert
            };

        } catch (error) {
            console.error('OpenWeather API Connection Failed:', error.message);
            return this._generateMockWeatherRisk(locationStr);
        }
    }

    _generateMockWeatherRisk(locationStr) {
        const rand = Math.random();
        let condition = 'Clear';
        let riskLevel = 'LOW';
        let score = 1;
        let alert = null;

        if (rand > 0.90) { // 10% chance
            condition = 'Thunderstorm';
            riskLevel = 'CRITICAL';
            score = 9;
            alert = "Approaching Cyclone - Immediate warehouse lock-down advised";
        } else if (rand > 0.70) { // 20% chance
            condition = 'Heavy Rain';
            riskLevel = 'HIGH';
            score = 7;
            alert = "Flash flood warning in delivery zones";
        } else if (rand > 0.40) {
            condition = 'Clouds';
            score = 2;
        }

        return {
            location: locationStr || "Chennai Region",
            temp: 28 + (Math.random() * 10 - 5), // 23 to 33
            condition,
            description: condition.toLowerCase(),
            windSpeed: score > 5 ? 45 : 12,
            riskLevel,
            score,
            alert,
            _mocked: true
        };
    }
}

module.exports = new OpenWeatherService();
