const { classifyEvent } = require("./aiService");
const { db } = require("../config/firebase");

async function detectSilentRisk(event) {
  const ai = await classifyEvent(event.description);

  if (ai.confidence >= 0.6 && ai.confidence < 0.8) {
    const risk = {
      eventId: event.id,
      label: ai.type,
      confidence: ai.confidence,
      riskLevel: "SILENT_RISK",
      createdAt: new Date()
    };

    await db.collection("silentRisks").add(risk);
    return risk;
  }

  return null;
}

async function analyzePatterns() {
  // Placeholder/TODO: Implement pattern analysis
  return [];
}

async function getActiveRisks() {
  const snapshot = await db.collection("silentRisks").where("resolved", "!=", true).get();
  const risks = [];
  snapshot.forEach(doc => risks.push({ id: doc.id, ...doc.data() }));
  return risks;
}

async function reviewRisk(id, action) {
  await db.collection("silentRisks").doc(id).update({
    status: action,
    reviewedAt: new Date(),
    resolved: true
  });
  return { success: true };
}

module.exports = { detectSilentRisk, analyzePatterns, getActiveRisks, reviewRisk };
