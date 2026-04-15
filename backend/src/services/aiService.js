const hf = require("../config/huggingface");

async function classifyEvent(text) {
  try {
    const result = await hf.textClassification({
      model: "jainjohn/logistics-event-classifier",
      inputs: text
    });

    if (result && result.length > 0) {
      const label = result[0].label;
      const score = result[0].score;

      return {
        type: label,
        severity: getSeverity(label),
        confidence: score
      };
    }
    return { type: 'NORMAL', severity: 'low', confidence: 0 };
  } catch (error) {
    console.error("AI Classification Error:", error);
    // Fallback
    return { type: 'NORMAL', severity: 'low', confidence: 0 };
  }
}

function getSeverity(label) {
  const highSeverity = ['THEFT', 'DAMAGE', 'URGENT', 'DELAY'];
  if (highSeverity.includes(label?.toUpperCase())) {
    return 'high';
  }
  return 'low';
}

module.exports = { classifyEvent };
