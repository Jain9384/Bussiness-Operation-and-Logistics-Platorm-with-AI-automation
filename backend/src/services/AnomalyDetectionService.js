const logger = require('../utils/logger');

/**
 * Anomaly Detection Service
 * 
 * Uses statistical methods to identify outliers in logistics data.
 * - Z-Score: Good for normal distributions
 * - IQR (Interquartile Range): Robust against extreme outliers
 */
class AnomalyDetectionService {

    /**
     * Detect anomalies using Z-Score
     * @param {Array<number>} data - Array of numerical values
     * @param {number} threshold - Z-Score threshold (default 2.5)
     */
    detectZScoreAnomalies(data, threshold = 2.5) {
        if (!data || data.length < 5) return { hasAnomalies: false, anomalies: [] };

        const mean = data.reduce((a, b) => a + b, 0) / data.length;
        const variance = data.reduce((sum, val) => sum + Math.pow(val - mean, 2), 0) / data.length;
        const stdDev = Math.sqrt(variance);

        if (stdDev === 0) return { hasAnomalies: false, anomalies: [] };

        const anomalies = [];
        data.forEach((val, index) => {
            const zScore = (val - mean) / stdDev;
            if (Math.abs(zScore) > threshold) {
                anomalies.push({
                    index: index,
                    value: val,
                    z_score: parseFloat(zScore.toFixed(2)),
                    severity: Math.abs(zScore) > 4 ? 'Critical' : 'High',
                    expected_range: [
                        parseFloat((mean - threshold * stdDev).toFixed(2)),
                        parseFloat((mean + threshold * stdDev).toFixed(2))
                    ]
                });
            }
        });

        return {
            hasAnomalies: anomalies.length > 0,
            anomalies: anomalies,
            stats: { mean, stdDev }
        };
    }

    /**
     * Detect multidimensional anomalies (Simplified Isolation Forest concept)
     * Checks if a specific data point deviates significantly from recent history across multiple dimensions.
     */
    detectMultivariateAnomaly(currentPoint, historicalPoints) {
        // normalize keys
        const keys = Object.keys(currentPoint).filter(k => typeof currentPoint[k] === 'number');
        const anomalyScores = {};
        let totalScore = 0;

        keys.forEach(key => {
            const values = historicalPoints.map(p => p[key]).filter(v => v !== undefined);
            if (values.length > 5) {
                const { anomalies } = this.detectZScoreAnomalies([...values, currentPoint[key]], 2.5);
                const isAnomaly = anomalies.some(a => a.value === currentPoint[key]);
                if (isAnomaly) {
                    anomalyScores[key] = 'Abnormal';
                    totalScore += 1;
                } else {
                    anomalyScores[key] = 'Normal';
                }
            }
        });

        return {
            isAnomaly: totalScore > 0,
            score: totalScore,
            dimensions: anomalyScores
        };
    }
}

module.exports = new AnomalyDetectionService();
