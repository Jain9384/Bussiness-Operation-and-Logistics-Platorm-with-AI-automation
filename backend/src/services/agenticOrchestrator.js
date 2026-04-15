const { GoogleGenerativeAI } = require('@google/generative-ai');
const { v4: uuidv4 } = require('uuid');
const toolRegistry = require('./toolRegistry');
const db = require('../config/database');

/**
 * Agentic Workflow Orchestrator
 * 
 * Implements ReAct (Reasoning + Acting) pattern for multi-step task execution.
 * Capable of planning, reasoning, and executing complex logistics workflows.
 */
class AgenticOrchestrator {
    constructor() {
        const key = process.env.GEMINI_API_KEY;
        if (!key) {
            console.error('[AgenticOrchestrator] ❌ Strict Key Validation Failed: GEMINI_API_KEY is missing');
            this.genAI = null;
        } else {
            // Check for invalid variations (Strict Rule 2)
            const invalidVars = ['gemni_apikey', 'gemini_key', 'GOOGLE_API_KEY', 'gemini_api_key'];
            for (const v of invalidVars) {
                if (process.env[v] && v !== 'GEMINI_API_KEY') {
                    console.warn(`[AgenticOrchestrator] ⚠️ Detected invalid key variation: ${v}. Ignoring per strict policy.`);
                }
            }
            this.genAI = new GoogleGenerativeAI(key);
        }
        this.maxSteps = 10;
        this.modelName = 'gemini-2.0-flash';
    }

    /**
     * Execute an agentic workflow for a user query
     * 
     * @param {string} query - User's natural language query
     * @param {object} context - Additional context (user, session, preferences)
     * @returns {object} - Final response with execution trace
     */
    async execute(query, context = {}) {
        const sessionId = context.sessionId || uuidv4();
        const startTime = Date.now();

        const workflowState = {
            sessionId,
            query,
            steps: [],
            toolsUsed: [],
            context: context,
            finalAnswer: null,
            reasoning: []
        };

        try {
            // Step 1: Classify task complexity
            const taskType = await this.classifyTask(query);

            if (taskType === 'simple') {
                // Direct response without multi-step workflow
                return await this.handleSimpleQuery(query, context);
            }

            // Step 2: Execute ReAct loop for complex tasks
            const result = await this.reactLoop(query, workflowState);

            // Step 3: Log interaction for evaluation
            await this.logInteraction({
                query,
                response: result.finalAnswer,
                workflow: workflowState,
                latency: Date.now() - startTime,
                userId: context.userId
            });

            return result;

        } catch (error) {
            console.error('Agentic orchestrator error:', error);
            if (!process.env.GEMINI_API_KEY || error.message.includes('GEMINI_API_KEY')) {
                return {
                    success: false,
                    status: "error",
                    message: "Invalid or missing GEMINI_API_KEY. Please check your .env configuration.",
                    action: "Ensure GEMINI_API_KEY is defined in your backend/.env file."
                };
            }
            return {
                success: false,
                error: error.message,
                fallback: await this.getFallbackResponse(query)
            };
        }
    }

    /**
     * ReAct Loop: Thought → Action → Observation → Repeat
     */
    async reactLoop(query, state) {
        const messages = this.buildSystemPrompt();
        messages.push({
            role: 'user',
            content: `Task: ${query}\n\nAvailable tools:\n${this.getToolDescriptions()}\n\nPlease solve this task step by step using the ReAct framework (Thought, Action, Observation).`
        });

        for (let step = 0; step < this.maxSteps; step++) {
            // Get AI's next thought/action
            const model = this.genAI.getGenerativeModel({ 
                model: this.modelName, 
                systemInstruction: messages.find(m => m.role === 'system').content 
            });

            // Format history for Gemini
            const geminiHistory = messages.filter(m => m.role !== 'system').map(m => ({
                role: m.role === 'assistant' ? 'model' : 'user',
                parts: [{ text: m.content }]
            }));

            const chat = model.startChat({ history: geminiHistory });
            let responseText = '';

            try {
                // If the last message is what we want to send:
                const lastMsg = geminiHistory.pop();
                const result = await chat.sendMessage(lastMsg.parts[0].text);
                responseText = result.response.text();
            } catch (err) {
                console.error('Gemini execution error:\n', err.stack || err);
                state.finalAnswer = "Error communicating with AI Core.";
                break;
            }

            messages.push({ role: 'assistant', content: responseText });

            // Parse response for actions
            const action = this.parseAction(responseText);

            if (!action) {
                // No action means reasoning is complete
                state.finalAnswer = response;
                state.steps.push({ step, type: 'final_answer', content: response });
                break;
            }

            // Execute action (tool call)
            const observation = await this.executeAction(action);
            state.toolsUsed.push(action.tool);
            state.steps.push({
                step,
                type: 'action',
                thought: this.extractThought(responseText),
                action: action,
                observation: observation
            });

            // Add observation to conversation
            messages.push({
                role: 'user',
                content: `Observation: ${JSON.stringify(observation.result, null, 2)}`
            });

            // Check if task is complete
            if (this.isTaskComplete(responseText, observation)) {
                state.finalAnswer = await this.synthesizeFinalAnswer(messages, query);
                break;
            }
        }

        return {
            success: true,
            answer: state.finalAnswer,
            workflow: state.steps,
            toolsUsed: state.toolsUsed,
            sessionId: state.sessionId
        };
    }

    /**
     * Build system prompt for agentic behavior
     */
    buildSystemPrompt() {
        return [{
            role: 'system',
            content: `You are an AI agent for a logistics platform. Your job is to help users by:
1. Breaking down complex questions into steps
2. Using available tools to gather data
3. Reasoning about the information
4. Providing accurate, actionable answers

Use the ReAct framework:
- **Thought**: Explain your reasoning
- **Action**: Choose a tool and parameters
- **Observation**: Analyze the tool's output
- Repeat until you have enough information

Format actions as:
Action: tool_name(param1="value1", param2="value2")

When you have the final answer, prefix it with "Final Answer:"`
        }];
    }

    /**
     * Get formatted tool descriptions for the agent
     */
    getToolDescriptions() {
        const tools = toolRegistry.listTools();
        return tools.map(tool => {
            const params = Object.entries(tool.parameters)
                .map(([name, spec]) => `${name}: ${spec.description}`)
                .join(', ');
            return `- ${tool.name}(${params}): ${tool.description}`;
        }).join('\n');
    }

    /**
     * Parse action from AI response
     */
    parseAction(response) {
        const actionMatch = response.match(/Action:\s*(\w+)\((.*?)\)/);
        if (!actionMatch) return null;

        const [, toolName, paramsStr] = actionMatch;
        const params = this.parseParams(paramsStr);

        return { tool: toolName, params };
    }

    /**
     * Parse parameters from action string
     */
    parseParams(paramsStr) {
        const params = {};
        const regex = /(\w+)=["']?([^,"']*)["']?/g;
        let match;

        while ((match = regex.exec(paramsStr)) !== null) {
            const [, key, value] = match;
            params[key] = isNaN(value) ? value : Number(value);
        }

        return params;
    }

    /**
     * Execute a tool action
     */
    async executeAction(action) {
        try {
            return await toolRegistry.executeTool(action.tool, action.params);
        } catch (error) {
            return {
                success: false,
                error: error.message
            };
        }
    }

    /**
     * Extract thought from response
     */
    extractThought(response) {
        const thoughtMatch = response.match(/Thought:\s*(.+?)(?=\n|Action:|$)/s);
        return thoughtMatch ? thoughtMatch[1].trim() : '';
    }

    /**
     * Check if task is complete
     */
    isTaskComplete(response, observation) {
        return response.includes('Final Answer:') ||
            response.toLowerCase().includes('task complete') ||
            !observation.success;
    }

    /**
     * Synthesize final answer from conversation
     */
    async synthesizeFinalAnswer(messages, originalQuery) {
        messages.push({
            role: 'user',
            content: `Based on the above workflow, provide a clear, concise final answer to the original question: "${originalQuery}"`
        });

        const model = this.genAI.getGenerativeModel({ 
            model: this.modelName, 
            systemInstruction: messages.find(m => m.role === 'system').content 
        });

        const geminiHistory = messages.filter(m => m.role !== 'system').map(m => ({
            role: m.role === 'assistant' ? 'model' : 'user',
            parts: [{ text: m.content }]
        }));

        const chat = model.startChat({ history: geminiHistory });
        
        try {
            const lastMsg = geminiHistory.pop();
            const result = await chat.sendMessage(lastMsg.parts[0].text);
            return result.response.text();
        } catch (err) {
            console.error('Gemini synthesis error:', err);
            return 'Task completed, but unable to synthesize final answer.';
        }
    }

    /**
     * Classify task complexity
     */
    async classifyTask(query) {
        const simplePatterns = [
            /what is/i,
            /show me/i,
            /get.*details/i,
            /status of/i
        ];

        const complexPatterns = [
            /analyze/i,
            /compare/i,
            /recommend/i,
            /optimize/i,
            /why/i,
            /how many.*and/i,
            /create/i,
            /add/i,
            /insert/i,
            /update/i,
            /delete/i,
            /new/i,
            /register/i,
            /log/i
        ];

        if (simplePatterns.some(p => p.test(query))) return 'simple';
        if (complexPatterns.some(p => p.test(query))) return 'complex';

        return 'simple'; // Default to simple
    }

    /**
     * Handle simple queries without full agentic loop
     */
    async handleSimpleQuery(query, context) {
        // Extract intent and route to appropriate tool
        const intent = await this.detectIntent(query);

        if (intent.tool) {
            const result = await toolRegistry.executeTool(intent.tool, intent.params);
            return {
                success: true,
                answer: this.formatSimpleResponse(result, query),
                workflow: [{ type: 'direct_tool_call', tool: intent.tool }],
                sessionId: context.sessionId || uuidv4()
            };
        }

        return this.getFallbackResponse(query);
    }

    /**
     * Detect intent from simple queries
     */
    async detectIntent(query) {
        const lowerQuery = query.toLowerCase();

        if (lowerQuery.includes('order') && lowerQuery.match(/\d+/)) {
            const orderId = parseInt(lowerQuery.match(/\d+/)[0]);
            return { tool: 'get_order_details', params: { orderId } };
        }

        if (lowerQuery.includes('inventory') || lowerQuery.includes('stock')) {
            return { tool: 'check_inventory', params: {} };
        }

        if (lowerQuery.includes('risk')) {
            return { tool: 'get_risk_assessments', params: {} };
        }

        if (lowerQuery.includes('delayed') || lowerQuery.includes('late')) {
            return { tool: 'calculate_delayed_orders', params: {} };
        }

        return { tool: null };
    }

    /**
     * Format simple response
     */
    formatSimpleResponse(toolResult, query) {
        if (!toolResult.success) {
            return `I encountered an error: ${toolResult.error}`;
        }

        const data = toolResult.result;

        if (Array.isArray(data)) {
            return `Found ${data.length} results for your query.`;
        }

        if (data.error) {
            return data.error;
        }

        return `Here's the information you requested: ${JSON.stringify(data, null, 2)}`;
    }

    /**
     * Get fallback response when agent can't help
     */
    async getFallbackResponse(query) {
        return {
            success: false,
            answer: "I'm not sure how to help with that specific request. Could you rephrase or ask about orders, inventory, shipments, or risks?",
            suggestions: [
                "Check order status",
                "View inventory levels",
                "See risk assessments",
                "Find delayed shipments"
            ]
        };
    }

    /**
     * Log interaction for evaluation pipeline
     */
    async logInteraction(data) {
        try {
            const [result] = await db.query(`
                INSERT INTO ai_interactions 
                (user_id, query, response, tools_used, workflow_steps, latency_ms, model_name, session_id)
                VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
                RETURNING id
            `, [
                data.userId || null,
                data.query,
                data.response,
                JSON.stringify(data.workflow.toolsUsed || []),
                JSON.stringify(data.workflow.steps || []),
                data.latency,
                this.modelName,
                data.workflow.sessionId
            ]);

            return result.rows[0]?.id;
        } catch (error) {
            console.error('Error logging interaction:', error);
        }
    }
}

// Export singleton instance
module.exports = new AgenticOrchestrator();
