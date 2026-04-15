const { PredictionFeedback, SalesPrediction, sequelize } = require('../models');
const salesPredictionService = require('./salesPrediction');
const logger = require('../utils/logger');

class FeedbackService {

    /**
     * Submit feedback for a prediction
     */
    async submitFeedback(data) {
        try {
            const feedback = await PredictionFeedback.create({
                prediction_id: data.predictionId,
                product_id: data.productId,
                actual_value: data.actualValue,
                user_correction: data.userCorrection,
                feedback_text: data.feedbackText,
                feedback_type: data.feedbackType
            });

            // Trigger immediate model adjustment if it's a significant correction
            if (data.userCorrection) {
                await this.adjustModelWeightsResponse(feedback);
            }

            return feedback;
        } catch (error) {
            logger.error('Error submitting feedback:', error);
            throw error;
        }
    }

    /**
     * "Retrain" the model by adjusting weights based on feedback
     * This is a simplified reinforcement learning approach.
     */
    async adjustModelWeightsResponse(feedback) {
        try {
            const prediction = await SalesPrediction.findByPk(feedback.prediction_id);
            if (!prediction || !prediction.metadata) return;

            const metadata = prediction.metadata; // Expecting { inputs: { algo1: val1, algo2: val2 } }

            // If we have the individual algorithm outputs stored in metadata
            if (metadata.algorithm_outputs) {
                const outputs = metadata.algorithm_outputs;
                const correctValue = parseFloat(feedback.user_correction);

                // Calculate error for each algorithm
                const errors = {};
                let totalInverseError = 0;

                for (const [algo, val] of Object.entries(outputs)) {
                    const error = Math.abs(val - correctValue);
                    errors[algo] = error;
                    // We want minimal error to have max weight. Use inverse.
                    // Add small epsilon to avoid divide by zero
                    totalInverseError += 1 / (error + 0.1);
                }

                // Calculate new ideal weights for this specific instance
                const newWeights = {};
                for (const [algo, error] of Object.entries(errors)) {
                    const weight = (1 / (error + 0.1)) / totalInverseError;
                    newWeights[algo] = weight;
                }

                // Update the global service weights (Moving Average update)
                // NewWeight = OldWeight * 0.9 + InstanceIdealWeight * 0.1
                const currentWeights = salesPredictionService.algorithmWeights;
                const learningRate = 0.1;

                for (const algo in currentWeights) {
                    if (newWeights[algo]) {
                        currentWeights[algo] = (currentWeights[algo] * (1 - learningRate)) + (newWeights[algo] * learningRate);
                    }
                }

                logger.info(`Model weights updated based on feedback for Prediction #${feedback.prediction_id}`);
                logger.info(`New Weights: ${JSON.stringify(currentWeights)}`);

                // Mark feedback as applied
                feedback.applied_to_model = true;
                await feedback.save();
            }

        } catch (error) {
            logger.error('Error adjusting model weights:', error);
        }
    }
}

module.exports = new FeedbackService();
