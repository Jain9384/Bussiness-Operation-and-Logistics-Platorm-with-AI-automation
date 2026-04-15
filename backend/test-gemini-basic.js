require('dotenv').config();
const { GoogleGenerativeAI } = require('@google/generative-ai');

async function test() {
    try {
        const key = process.env.GEMINI_API_KEY;
        const genAI = new GoogleGenerativeAI(key);
        const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });

        console.log("Testing basic API call to gemini-1.5-flash...");
        const result = await model.generateContent("Hello!");
        console.log("Success:", result.response.text());

        console.log("Testing with large system instruction...");
        const largeModel = genAI.getGenerativeModel({ 
            model: 'gemini-1.5-flash', 
            systemInstruction: "ROLE:\nYou are a Real-Time Enterprise Logistics & Operations AI Assistant.\n".repeat(50) 
        });
        const result2 = await largeModel.generateContent("Analyze risks.");
        console.log("Success with SysInst:", result2.response.text());

    } catch (err) {
        require('fs').writeFileSync('error.txt', err.message + '\n\n' + err.stack);
        console.error("API Error occurred, written to error.txt");
    }
}
test();
