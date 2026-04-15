const functions = require("firebase-functions");
const admin = require("firebase-admin");
const nodemailer = require("nodemailer");

admin.initializeApp();
const db = admin.firestore();

// Email setup
const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: functions.config().email.user,
    pass: functions.config().email.pass
  }
});

// ⏰ Scheduled Daily AI Summary
exports.dailyGenAISummary = functions.pubsub
  .schedule("59 23 * * *")
  .timeZone("Asia/Kolkata")
  .onRun(async () => {

    const snapshot = await db.collection("events").get();

    let total = snapshot.size;
    let delays = 0;

    snapshot.forEach(doc => {
      if (doc.data().type === "DELAY") delays++;
    });

    const summary = {
      date: new Date().toDateString(),
      totalEvents: total,
      delays,
      insight: `Out of ${total} events, ${delays} delays were detected.`,
      createdAt: new Date()
    };

    await db.collection("dailySummaries").add(summary);

    // Send email
    await transporter.sendMail({
      to: "admin@company.com",
      subject: "📊 Daily Logistics AI Report",
      html: `
        <h3>Daily Operations Summary</h3>
        <p>Total Events: ${total}</p>
        <p>Delays: ${delays}</p>
        <p>${summary.insight}</p>
      `
    });

    return null;
  });
