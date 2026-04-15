/**
 * AI Risk Synthesis Service
 * Utilizes OpenAI to analyze traffic, weather, and market conditions 
 * and generate real-time playbooks.
 */
const { OpenAI } = require('openai');

class AIRiskSynthesisService {
    constructor() {
        this.openai = new OpenAI({
            apiKey: process.env.OPENAI_API_KEY
        });

        // Configurable mock toggle if LLM is unavailable or for speed
        this.useMock = process.env.MOCK_AI === 'true' || !process.env.OPENAI_API_KEY;
    }

    async synthesizeRisks(traffic, weather, economic, activeOpsCount) {
        if (this.useMock) {
            return this._generateMockSynthesis(traffic, weather, economic);
        }

        try {
            const prompt = `
            You are the AGI Commander for a global logistics network.
            Analyze the following real-time external data vectors and synthesize a unified command center risk report.

            INPUT PARAMETERS:
            - Traffic Risk: ${JSON.stringify(traffic)}
            - Weather Risk: ${JSON.stringify(weather)}
            - Economic/Market Risk: ${JSON.stringify(economic)}
            - Active Operations Count: ${activeOpsCount}

            OUTPUT FORMAT (JSON ONLY):
            {
                "unifiedRiskScore": [Number 0-100],
                "alertLevel": ["NOMINAL", "ELEVATED", "HIGH", "CRITICAL"],
                "summary": "2-3 sentences summarizing the situation",
                "affectedVectors": ["List of impacted operations e.g., 'Orders Region A', 'Inventory Route C'"],
                "mitigationPlaybook": [
                    { "action": "Specific action string", "targetModule": "orders|inventory|employees", "priority": "high|medium" }
                ]
            }
            `;

            const response = await this.openai.chat.completions.create({
                model: "gpt-4", // or gpt-3.5-turbo if cost is concern
                messages: [{ role: "system", content: prompt }],
                response_format: { type: "json_object" }
            });

            const parsed = JSON.parse(response.choices[0].message.content);
            return parsed;

        } catch (error) {
            console.error('OpenAI Synthesis Error:', error.message);
            return this._generateMockSynthesis(traffic, weather, economic);
        }
    }

    _generateMockSynthesis(traffic, weather, economic) {
        // Calculate a basic unified score based on the highest underlying risk
        let maxScore = Math.max(
            (traffic.score || 1) * 10,
            (weather.score || 1) * 10,
            (economic.score || 1) * 10
        );

        // Add some noise
        maxScore = Math.min(100, maxScore + (Math.random() * 10 - 5));

        let alertLevel = 'NOMINAL';
        if (maxScore > 85) alertLevel = 'CRITICAL';
        else if (maxScore > 65) alertLevel = 'HIGH';
        else if (maxScore > 40) alertLevel = 'ELEVATED';

        const playbook = [];
        let summaryBody = [];

        if (weather.score > 6) {
            playbook.push({ action: "Reroute vulnerable deliveries away from storm path", targetModule: "orders", priority: "high" });
            playbook.push({ action: "Alert delivery staff to seek shelter", targetModule: "employees", priority: "high" });
            summaryBody.push(`Severe weather (${weather.condition}) impacting operations.`);
        }

        if (traffic.score > 6) {
            playbook.push({ action: "Recalculate dynamic ETAs for pending orders", targetModule: "orders", priority: "medium" });
            summaryBody.push(`Major traffic incidents causing regional delays.`);
        }

        if (economic.score > 6) {
            playbook.push({ action: "Expedite reorders from secondary suppliers", targetModule: "inventory", priority: "high" });
            summaryBody.push(`Supplier economic instability detected.`);
        }

        if (playbook.length === 0) {
            playbook.push({ action: "Monitor systems normally", targetModule: "all", priority: "low" });
            summaryBody.push("All external risk vectors are within nominal operating parameters.");
        }

        return {
            unifiedRiskScore: Math.round(maxScore),
            alertLevel,
            summary: summaryBody.join(" "),
            affectedVectors: playbook.map(p => p.targetModule),
            mitigationPlaybook: playbook,
            _mocked: true
        };
    }
}

module.exports = new AIRiskSynthesisService();
