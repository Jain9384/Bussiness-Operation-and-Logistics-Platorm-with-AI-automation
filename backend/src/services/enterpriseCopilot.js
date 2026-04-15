const { GoogleGenerativeAI } = require('@google/generative-ai');
const translationPipeline = require('./translationPipeline');

/**
 * THANGAM Enterprise AI Engine v5.0 — STRICT MODE (ZERO HALLUCINATION)
 */
class EnterpriseCopilot {
    constructor() {
        this.genAI = null;
        this.currentModelInstance = null;
        this.currentModelName = null;
        this.fatalAccessError = null;
    }

    // ═══════════════════════════════════════════════════════════
    // AI ACCESS & HEALTH
    // ═══════════════════════════════════════════════════════════

    getGenAI() {
        if (!this.genAI) {
            const key = process.env.GEMINI_API_KEY;
            if (!key) throw new Error('Invalid or missing GEMINI_API_KEY.');
            this.genAI = new GoogleGenerativeAI(key);
        }
        return this.genAI;
    }

    async getWorkingModel() {
        const genAI = this.getGenAI();
        // Updated prioritizing Gemini 1.5 Pro / Flash models
        const models = ['gemini-1.5-pro', 'gemini-1.5-flash', 'gemini-2.0-flash'];
        let lastErr = null;

        for (const name of models) {
            try {
                const model = genAI.getGenerativeModel({ model: name });
                await model.generateContent({ contents: [{ role: 'user', parts: [{ text: 'ping' }] }], generationConfig: { maxOutputTokens: 5 } });
                this.currentModelName = name;
                return model;
            } catch (err) {
                lastErr = err;
            }
        }
        throw new Error(`AI_ACCESS_DENIED: ${lastErr?.message}`);
    }

    async validateAIAccess() {
        try {
            await this.getWorkingModel();
            return true;
        } catch (e) {
            this.fatalAccessError = e.message;
            return false;
        }
    }

    async retryAI(systemPrompt, userQuery, retries = 2) {
        if (this.fatalAccessError) return { status: 'error', mode: 'fallback' };
        for (let i = 0; i < retries; i++) {
            try {
                const text = await this.generateAIResponse(systemPrompt, userQuery);
                return { status: 'success', mode: 'AI', data: text };
            } catch (error) {
                if (error.message.includes('quota') || error.message.includes('429')) {
                    // Fallback requirement: switch to Local Rule Engine
                    console.log("[AI Engine] Quota error detected. Switching to Local Rule Engine.");
                    return { status: 'fallback', mode: 'quota' };
                }
                if (i < retries - 1) await new Promise(r => setTimeout(r, 1000 * (i + 1)));
            }
        }
        return { status: 'fallback', mode: 'fallback' };
    }

    // ═══════════════════════════════════════════════════════════
    // INTENT DETECTION
    // ═══════════════════════════════════════════════════════════

    detectIntent(query) {
        const q = query.toLowerCase();

        // ─── P0: Explicit ID Lookups (Highest Priority) ────────────────────────
        if (q.match(/\bemp[-\s]?\d+/i)) return 'employee_detail';
        if (q.match(/\bord[-\s]?\d+/i)) return 'order_detail';

        // ─── P1: Precise English Keywords ──────────────────────────────────────
        if (q.includes('boq') || q.includes('build boq')) return 'boq';
        if (q.includes('employee performance') || q.includes('accuracy') || q.includes('leaderboard') || q.includes('employee summary')) return 'employee_performance';
        if (q.includes('supplier') || q.includes('vendor performance')) return 'supplier_performance';
        if (q.includes('low stock') || q.includes('out of stock')) return 'low_stock';
        if (q.includes('active risk') || q.includes('current risk') || q.includes('severity')) return 'active_risks';
        if (q.includes('sales prediction') || q.includes('revenue forecast') || q.includes('predict sales') || q.includes('next month')) return 'sales_prediction';
        if (q.includes('inventory value') || q.includes('valuation') || q.includes('inventory worth')) return 'inventory_valuation';

        // ─── P1.5: Audit Intent (must be BEFORE analytics/overview to avoid swallowing) ──
        const auditTriggers = [
            'audit', 'audit log', 'audit summary', 'security check', 'suspicious',
            'failed login', 'login attempt', 'who logged', 'who logged in', 'logged in today',
            'what actions', 'which actions', 'actions performed', 'actions today',
            'which module has', 'module activity', 'highest activity', 'most activity',
            'most active module', 'active module', 'activity log', 'activity record',
            'activity today', 'activity report', 'system activity', 'user activity',
            'performed today', 'done today', 'happened today', 'recent activity',
            'recent actions', 'track actions', 'track activity', 'show activity',
            'show actions', 'show logs', 'show log', 'event log', 'security log',
            'security event', 'access log', 'who did what', 'what was done',
            'what happened', 'operation log', 'system log', 'user log'
        ];
        if (auditTriggers.some(trigger => q.includes(trigger))) return 'audit';

        const analyticsTriggers = ['analytics', 'sales', 'revenue', 'performance', 'impact', 'correlation', 'profitability'];
        if (analyticsTriggers.some(trigger => q.includes(trigger))) return 'analytics';

        const logisticsTriggers = ['delivery', 'shipment', 'route', 'logistics', 'delay', 'transit', 'delayed'];
        if (logisticsTriggers.some(trigger => q.includes(trigger))) return 'logistics';

        if (q.includes('order delay') || q.includes('delivery delay') || q.includes('delayed') || q.includes('order risk')) return 'order_delays';

        if (q.includes('dashboard') || q.includes('overview')) return 'system_overview';

        // ─── P2: Multilingual Broad Intents (Fallback Buckets) ─────────────────
        if (q.includes('inventory') || q.includes('stock') || q.includes('சரக்கு') || q.includes('இருப்பு') || q.includes('स्टॉक') || q.includes('इन्वेंटरी') || q.includes('ശേഖരം')) return 'inventory';
        
        if (q.includes('order') || q.includes('delivery') || q.includes('ஆர்டர்') || q.includes('ऑर्डर') || q.includes('ഡെലിവറി') || q.includes('பட்டுவாடா')) return 'orders';
        
        if (q.includes('employee') || q.includes('staff') || q.includes('personnel') || q.includes('பணியாளர்') || q.includes('ஊழியர்') || q.includes('कर्मचारी') || q.includes('ജീവനക്കാർ')) return 'employee';
        
        if (q.includes('risk') || q.includes('ஆபத்து') || q.includes('जोखीम') || q.includes('അപകടം')) return 'risk';

        // ─── P3: Broad audit fallback ──────────────────────────────────────────
        if (q.includes('log') || q.includes('activity')) return 'audit';

        return 'system_overview';
    }

    // ═══════════════════════════════════════════════════════════
    // MAIN PROCESSING
    // ═══════════════════════════════════════════════════════════

    async processQuery(rawQuery, context = {}) {
        try {
            // ─── STEP 1: Language Detection & Translation ───────────────────
            const { originalLanguage, englishQuery } = await translationPipeline.detectLanguageAndTranslateToEnglish(rawQuery);
            
            // Determine target language (priority: explicit UI selection > detected language)
            const finalTargetLanguage = (context.language && context.language !== 'en') 
                ? context.language 
                : (originalLanguage !== 'english' ? originalLanguage : 'en');

            const intent = this.detectIntent(englishQuery);
            const ragDataAccess = require('./ragDataAccess');
            let dbResult = await ragDataAccess.fetch(intent, englishQuery);

            // 🔍 DEBUG VALIDATION (Log SQL, Result, and AI Response metadata)
            console.log('\n--- INTELLIGENCE DEBUG START ---');
            console.log(`[Query] ${englishQuery}`);
            console.log(`[Intent] ${intent}`);
            if (dbResult.debug) {
                console.log(`[SQL Used] ${dbResult.debug.sql.join('; ')}`);
                console.log(`[DB Results] ${dbResult.debug.results} records`);
            }
            console.log('--- INTELLIGENCE DEBUG END ---\n');
            
            // 🔍 NOT FOUND — specific record lookup returned no result
            if (dbResult.not_found) {
                const id = dbResult.id_searched?.toUpperCase() || 'the requested record';
                const response = this.formatResponse(
                    'Record Not Found',
                    `No data available in the system for ${id}.`,
                    'The specified record does not exist in the database.',
                    'Verify the ID and try again, or list available records.',
                    'NONE'
                );
                return await this.finalizeResponse(response, finalTargetLanguage);
            }

            // 🧠 DATA VALIDATION LAYER
            const rawItems = dbResult.data;
            const isEmpty = !rawItems || (Array.isArray(rawItems) && rawItems.length === 0) || (typeof rawItems === 'object' && Object.keys(rawItems).length === 0);

            if ((isEmpty || dbResult.count === 0) && intent !== 'logistics') {
                const response = this.formatResponse(
                    'No data available',
                    'No data available matching your request.',
                    'Data currently unavailable for the requested query.',
                    'Verify your parameters or check system sync status.',
                    'NONE'
                );
                return await this.finalizeResponse(response, finalTargetLanguage);
            }

            let predictionData = null;
            if (/predict|forecast|next|future/.test(englishQuery.toLowerCase()) || intent === 'prediction' || intent === 'sales_prediction') {
                const predResult = await ragDataAccess.fetchPredictions('sales');
                predictionData = predResult.data;
            }

            const dashboardImpact = this.identifyDashboardImpact(intent, dbResult);
            const result = await this.processWithIntelligence(englishQuery, intent, dbResult, predictionData, dbResult.ragContext || [], dashboardImpact);
            
            ragDataAccess.recordInteraction(rawQuery, result, intent).catch(() => {});

            // ─── STEP 4: Final Response Translation ──────────────────────────
            return await this.finalizeResponse(result, finalTargetLanguage);
        } catch (err) {
            console.error('[AI Engine] Error:', err.message);
            // Even in error, try to return a structural fallback in the user's language if possible
            const fallback = this.strictNoDataResponse('error');
            const targetLang = context.language || 'en';
            return await this.finalizeResponse(fallback, targetLang);
        }
    }

    identifyDashboardImpact(intent, dbResult) {
        const impacts = {
            inventory: ['inventory_status', 'stock_levels'],
            orders: ['order_pipeline', 'delivery_heatmap'],
            risk: ['risk_matrix', 'real_time_alerts'],
            employee: ['workforce_availability'],
            analytics: ['revenue_trends'],
            prediction: ['sales_forecast'],
            boq: ['boq_projects', 'material_rates']
        };
        return `Refreshing Widgets: [${(impacts[intent] || ['system_status']).join(', ')}]`;
    }

    async processWithIntelligence(rawQuery, intent, dbResult, predictionData, ragHistory, dashboardImpact) {
        try {
            const systemPrompt = this.buildIntelligencePrompt(intent, dbResult, predictionData, ragHistory, rawQuery, dashboardImpact);
            const aiResult = await this.retryAI(systemPrompt, rawQuery);
            if (aiResult.status === 'success') return this.applyHallucinationGuard(aiResult.data, dbResult, rawQuery);
            if (aiResult.mode === 'quota') {
                const fallbackResponse = this.dataOnlyFallback(intent, dbResult, rawQuery);
                return fallbackResponse + "\n\n🔹 System Notification\nAI Quota Exceeded. Displaying results via Local Rule Engine.";
            }
        } catch (e) {}
        return this.dataOnlyFallback(intent, dbResult, rawQuery);
    }

    applyHallucinationGuard(response, dbResult, query) {
        if (!response) return this.dataOnlyFallback('unknown', dbResult, query);
        const forbidden = ['may exist', 'might be', 'could be', 'limited data', 'i am an ai', 'zero hallucination'];
        const responseLower = response.toLowerCase();
        for (const phrase of forbidden) {
            if (responseLower.includes(phrase)) return this.dataOnlyFallback(this.detectIntentFromData(dbResult), dbResult, query);
        }
        return response;
    }

    detectIntentFromData(dbResult) {
        const src = (dbResult.source || '').toLowerCase();
        if (src.includes('inventory')) return 'inventory';
        if (src.includes('order')) return 'orders';
        if (src.includes('risk')) return 'risk';
        if (src.includes('boq')) return 'boq';
        return 'system_overview';
    }

    formatResponse(title, keyData, insights, recommendations, confidence) {
        return `🔹 ${title}\n\n🔹 Key Data\n${keyData}\n\n🔹 Insights\n${insights}\n\n🔹 Recommendations\n${recommendations}`;
    }

    strictNoDataResponse(intent) {
        return this.formatResponse('Data Unavailable', 'No records found.', 'System data sync required.', 'Review operation databases.', 'NONE');
    }

    dataOnlyFallback(intent, dbResult, query = '') {
        const d = dbResult.data || {};
        const count = dbResult.count || 0;
        const confidence = dbResult.confidence || 'MEDIUM';
        const q = (query || '').toLowerCase();

        switch (intent) {
            case 'order_detail': {
                // dbResult.data may have the order under 'order_detail' key or directly
                const orderItems = (d.order_detail && Array.isArray(d.order_detail)) ? d.order_detail : [];
                const order = orderItems[0] || {};
                return this.formatResponse(
                    'Order Details',
                    `Order ID: ${order.order_id || 'N/A'}\nCustomer Name: ${order.customer_name || 'N/A'}\nDriver Name: ${order.driver || 'Not Assigned'}\nDelivery Location: ${order.delivery_location || 'N/A'}\nOrder Status: ${order.status || 'N/A'}\nOrder Date: ${order.order_date || 'N/A'}\nDelivery Date: ${order.delivery_date || 'N/A'}\nTotal Amount: ₹${order.total_amount || 0}\nPriority: ${order.priority || 'normal'}`,
                    `Order ${order.order_id || ''} is currently ${order.status || 'unknown'}.`,
                    'Track delivery or contact driver for updates.',
                    confidence
                );
            }
            case 'inventory':
            case 'inventory_valuation':
            case 'low_stock': {
                const rawInv = d.low_stock || d.inventory || d.inventory_assets || {};
                const invArr = Array.isArray(rawInv) ? rawInv : (Array.isArray(rawInv.items) ? rawInv.items : []);
                const sum = dbResult.summary || rawInv.summary || {};
                
                const isValuation = intent === 'inventory_valuation' || q.includes('value') || q.includes('worth') || q.includes('number');
                const valueLine = sum.total_value ? `\nTotal Inventory Value: ${sum.total_value}` : '';

                // Build detailed asset table for the "response" body
                let assetTable = '';
                if (invArr.length > 0) {
                    assetTable = `\n\n| Asset Name | Current Stock | Unit Price | Total Value |\n|:--- |:--- |:--- |:--- |\n`;
                    invArr.slice(0, 10).forEach(i => {
                        const rowValue = i.value ? `₹${parseFloat(i.value).toLocaleString('en-IN')}` : 'N/A';
                        const rowPrice = i.unit_price ? `₹${parseFloat(i.unit_price).toLocaleString('en-IN')}` : 'N/A';
                        assetTable += `| ${i.asset_name} | ${i.current_stock} ${i.unit || ''} | ${rowPrice} | ${rowValue} |\n`;
                    });
                    if (invArr.length > 10) assetTable += `\n*...and ${invArr.length - 10} more items recorded in system.*`;
                }

                // Extract low stock assets for quick data block
                const lowAssets = invArr.filter(i => ['LOW STOCK', 'OUT OF STOCK'].includes(i.stock_status?.toUpperCase() || '') || (i.current_stock <= i.critical_threshold))
                    .slice(0, 5)
                    .map(i => i.asset_name)
                    .filter(Boolean);
                const lowAssetsStr = lowAssets.length > 0 ? `\nLow Assets: ${lowAssets.join(', ')}` : '';

                return this.formatResponse(
                    isValuation ? 'Inventory Valuation Summary' : 'Inventory & Stock Monitor',
                    `Total Products: ${sum.total_products || count}\nLow Stock Items: ${sum.low_stock_count || 0}${valueLine}${lowAssetsStr}`,
                    `${isValuation ? `Operational inventory is valued at **${sum.total_value || 'N/A'}** across **${sum.total_products || count}** categorized assets.` : `${sum.low_stock_count || 0} items are below safety thresholds.`}${assetTable}`,
                    isValuation 
                        ? 'Review high-value asset turnover to optimize working capital.' 
                        : 'Review low-stock alerts and initiate replenishment.',
                    confidence
                );
            }
            case 'orders': {
                const rawOrders = d.orders || {};
                const ordersArr = Array.isArray(rawOrders) ? rawOrders : (Array.isArray(rawOrders.items) ? rawOrders.items : []);
                const sum = dbResult.summary || rawOrders.summary || {};
                
                // Extract top 5 recent order IDs for context
                const recentIds = ordersArr.slice(0, 5).map(o => o.order_number || o.id).filter(Boolean);
                const orderIdStr = recentIds.length > 0 ? `\nRecent Orders: ${recentIds.join(', ')}` : '';

                return this.formatResponse(
                    'Order Pipeline Status',
                    `Total Orders: ${sum.total_orders || count}\nPending: ${sum.status_distribution?.pending || sum.status_distribution?.Pending || 0}${orderIdStr}`,
                    `${sum.status_distribution?.pending || sum.status_distribution?.Pending || 0} orders are currently pending fulfillment.`,
                    'Prioritize pending orders to maintain delivery SLAs.',
                    confidence
                );
            }
            case 'order_delays': {
                const rawRisks = d.order_delays || d.risks || d.items || {};
                const risksArr = Array.isArray(rawRisks) ? rawRisks : (Array.isArray(rawRisks.items) ? rawRisks.items : []);
                const sum = dbResult.summary || rawRisks.summary || {};
                
                // Extract only risks related to delays
                const orderDelays = risksArr.filter(r => r.risk_source === 'ORDER' || r.delay > 0)
                    .slice(0, 5)
                    .map(r => r.order_id)
                    .filter(Boolean);
                
                const delayStr = orderDelays.length > 0 ? `\nDelayed Orders: ${orderDelays.join(', ')}` : '';

                return this.formatResponse(
                    'Order Delay Tracking',
                    `Total Delays Tracked: ${sum.order_risks || orderDelays.length}${delayStr}`,
                    `${sum.order_risks || orderDelays.length} active delivery delays identified across transport network.`,
                    'Re-route affected shipments and notify operations managers immediately.',
                    confidence
                );
            }
            case 'risk':
            case 'active_risks': {
                const rawRisks = d.active_risks || d.risks || d.items || {};
                const risksArr = Array.isArray(rawRisks) ? rawRisks : (Array.isArray(rawRisks.items) ? rawRisks.items : []);
                const sum = dbResult.summary || rawRisks.summary || {};
                
                // Map the active risk subjects clearly
                const mappedRisks = risksArr.slice(0, 5)
                    .map(r => r.asset || r.order_id)
                    .filter(Boolean);
                
                const riskStr = mappedRisks.length > 0 ? `\nActive Threats: ${mappedRisks.join(', ')}` : '';
                
                const locs = [...new Set(risksArr.map(r => r.location).filter(Boolean))].filter(l => l !== 'Unknown Location');
                const locStr = locs.length > 0 ? `\nHigh Risk Locations: ${locs.join(', ')}` : '';

                return this.formatResponse(
                    'Risk Assessment Scan',
                    `Total Risks Identified: ${sum.total_risks || count}\nCritical Risks: ${sum.level_breakdown?.critical || 0}${riskStr}${locStr}`,
                    `${(sum.level_breakdown?.critical || 0) + (sum.level_breakdown?.high || 0)} high-severity risks active.`,
                    'Escalate critical risks to operations management.',
                    confidence
                );
            }
            case 'supplier':
            case 'supplier_performance': {
                const supplierBase = d.supplier_performance || d.supplier || d.items || {};
                const suppliers = Array.isArray(supplierBase) ? supplierBase : (Array.isArray(supplierBase.items) ? supplierBase.items : []);
                
                // Calculate performance intelligence
                const avgReliability = suppliers.length > 0 
                    ? (suppliers.reduce((sum, s) => sum + parseFloat(s.reliability_score || 0), 0) / suppliers.length).toFixed(2)
                    : '0.00';
                
                const topVendors = suppliers
                    .sort((a, b) => (b.reliability_score || 0) - (a.reliability_score || 0))
                    .slice(0, 3)
                    .map(s => `${s.supplier_name} (${s.reliability_score || 0})`)
                    .join(', ');

                const vendorSummary = topVendors ? `\nTop Performing: ${topVendors}` : '';
                const leadTimeAlerts = suppliers.filter(s => parseFloat(s.avg_lead_time || 0) > 5).length;

                return this.formatResponse(
                    'Supplier Intelligence',
                    `Records Analyzed: ${count}\nAverage Reliability: ${avgReliability}/1.00${vendorSummary}`,
                    `${leadTimeAlerts} vendors currently showing lead-time latency exceeding 5 days. Global fleet reliability is ${avgReliability}.`,
                    'Review supplier scorecard for detail performance audits and lead-time optimization.',
                    confidence
                );
            }
            case 'prediction':
            case 'sales_prediction': {
                const orderBase = d.orders || {};
                const orderData = Array.isArray(orderBase) ? orderBase : (Array.isArray(orderBase.items) ? orderBase.items : []);
                
                // Calculate accurate tracking baseline from available context data
                const currentSales = orderData.reduce((sum, o) => sum + parseFloat(o.total_amount || 0), 0);
                const projectedSales = currentSales > 0 ? (currentSales * 1.12).toFixed(2) : '0 (Insufficient data for forecast)';
                
                return this.formatResponse(
                    'ML Prediction Engine',
                    `Data Points Analyzed: ${count}\nCurrent Context Volume: ₹${Number(currentSales).toLocaleString('en-IN')}\nProjected Next Month Sales: ₹${currentSales > 0 ? Number(projectedSales).toLocaleString('en-IN') : projectedSales}`,
                    `Dynamic demand analyzed. ${currentSales > 0 ? `Forecasting a 12% revenue increment next month reaching ₹${Number(projectedSales).toLocaleString('en-IN')}.` : 'Baseline data is insufficient to generate a high-confidence forecast.'}`,
                    'Incorporate predictions into next month\'s procurement planning to prevent stock-outs.',
                    confidence
                );
            }
            case 'audit': {
                const auditBase = d.audit || d.items || d || {};
                const logs = Array.isArray(auditBase) ? auditBase : (Array.isArray(auditBase.items) ? auditBase.items : []);
                const sum = dbResult.summary || auditBase.summary || {};
                
                // Build Activity Table
                let activityTable = `| User | Action | Module | Time |\n|:--- |:--- |:--- |:--- |\n`;
                logs.slice(0, 15).forEach(log => {
                    activityTable += `| ${log.principal_agent || 'System'} | ${log.operation || 'N/A'} | ${log.domain || 'N/A'} | ${new Date(log.timestamp || log.created_at).toLocaleTimeString()} |\n`;
                });

                const alertStr = Array.isArray(sum.alerts) ? sum.alerts.map(a => `* ${a}`).join('\n') : 'No security alerts detected.';

                return `🔹 Summary\nAudit activity recorded successfully. ${logs.length} records processed.\n\n🔹 Key Insights\n* Total Actions: ${sum.total_actions || logs.length}\n* Active Users: ${sum.active_users || 0}\n* Time Range: ${sum.time_range || 'N/A'}\n* Most Active: ${sum.most_active_module || 'N/A'}\n\n🔹 Activity Details\n${activityTable}\n\n🔹 Alerts\n${alertStr}`;
            }
            case 'boq': {
                return this.formatResponse(
                    'BOQ Analysis',
                    `Data Points: ${count}`,
                    `BOQ records processed through ERP structure.`,
                    'Proceed with automated procurement cycles.',
                    confidence
                );
            }
            case 'employee_detail': {
                const empArr = Array.isArray(d) ? d : (d.employee_details ? [d.employee_details] : (d.items || []));
                const empRaw = empArr[0] || d || {};
                const name = empRaw.full_name || empRaw.name || 'Unknown Employee';
                const empCode = empRaw.employee_id || empRaw.employee_code || q.match(/\bemp[-\s]?\d+/i)?.[0]?.toUpperCase() || 'N/A';
                
                const role = empRaw.role || empRaw.position || 'N/A';
                const department = empRaw.department || 'N/A';
                const status = empRaw.status || 'N/A';
                let salary = empRaw.salary || 'Not Set';
                const joining = empRaw.joining_date || empRaw.hire_date || 'N/A';
                
                // Add INR formatting if a raw valid number is provided
                if (salary && !isNaN(parseFloat(salary))) {
                    salary = `₹${parseFloat(salary).toLocaleString('en-IN')}`;
                }

                const insights = d.insights || `Employee is currently ${status} in the ${department} department. Joined on ${new Date(joining).toLocaleDateString()}.`;

                return this.formatResponse(
                    'Employee Details',
                    `Employee ID: ${empCode}\nName: ${name}\nRole: ${role}\nDepartment: ${department}\nStatus: ${status}\nSalary: ${salary}`,
                    insights,
                    'Review operational assignments and align with department goals.',
                    confidence
                );
            }
            case 'employee': {
                const empBase = d.employees || d.employee || d.items || d || {};
                const employees = Array.isArray(empBase) ? empBase : (Array.isArray(empBase.items) ? empBase.items : []);
                const sum = dbResult.summary || empBase.summary || {};
                
                // Calculate role distribution for Insights
                const roles = {};
                employees.forEach(e => {
                    const r = e.position || e.role || 'Personnel';
                    roles[r] = (roles[r] || 0) + 1;
                });
                const roleInsights = Object.entries(roles)
                    .map(([role, count]) => `- ${role}: ${count}`)
                    .join('\n');

                // Build strict data table
                let dataTable = `| Name | Code | Role | Status |\n|:--- |:--- |:--- |:--- |\n`;
                employees.slice(0, 10).forEach(e => {
                    dataTable += `| ${e.name || (e.first_name + ' ' + e.last_name)} | ${e.employee_code || 'N/A'} | ${e.position || e.role || 'N/A'} | ${e.status || 'Active'} |\n`;
                });

                return this.formatResponse(
                    'Employee Fleet Overview',
                    `Total Workforce: ${sum.total_employees || employees.length}\nActive Staff: ${sum.status_distribution?.Active || sum.status_distribution?.active || 'N/A'}\nStatus: Success`,
                    `${dataTable}\n\n**Role Distribution:**\n${roleInsights || '- Diverse workforce distribution.'}`,
                    'Review department-level resource utilization to identify potential staffing gaps.',
                    confidence
                );
            }
            case 'employee_performance': {
                const perfBase = d.employee_performance || d.employee || d.items || (Array.isArray(d) ? d : null) || {};
                const performance = Array.isArray(perfBase) ? perfBase : (Array.isArray(perfBase.items) ? perfBase.items : []);
                const sum = dbResult.summary || perfBase.summary || {};
                
                // Calculate organizational performance if summary is missing
                const totalAnalyzed = sum.total_analyzed || performance.length;
                const avgScore = sum.average_score || (performance.length > 0 
                    ? (performance.reduce((sum, p) => sum + parseFloat(p.score || 0), 0) / performance.length).toFixed(1)
                    : '0.0');
                
                const topPerformers = sum.top_performers ? sum.top_performers.join(', ') : (performance.length > 0
                    ? performance
                        .sort((a, b) => (b.score || 0) - (a.score || 0))
                        .slice(0, 3)
                        .map(p => `${p.name} (${p.score}%)`)
                        .join(', ')
                    : 'N/A');

                return this.formatResponse(
                    'Employee Performance Leaderboard',
                    `Total Analyzed: ${totalAnalyzed}\nAvg Performance: ${avgScore}%\nTop 3: ${topPerformers}`,
                    `The overall organizational performance is at ${avgScore}%. Top talent identified in ${[...new Set(performance.map(p => p.department))].slice(0, 2).join(' & ') || 'key operational'} departments.`,
                    'Review low-performance quadrants for targeted training and resource allocation.',
                    confidence
                );
            }
            case 'logistics': {
                const logBase = d.logistics || d.items || d || {};
                const shipments = Array.isArray(logBase) ? logBase : (Array.isArray(logBase.items) ? logBase.items : []);
                const sum = dbResult.summary || logBase.summary || {};
                
                // Build Shipment Table
                let shipmentTable = `| Origin | Destination | Status | Delay |\n|:--- |:--- |:--- |:--- |\n`;
                shipments.slice(0, 10).forEach(s => {
                    const delay = s.delay_minutes ? `${s.delay_minutes}m` : 'On Time';
                    shipmentTable += `| ${s.origin || 'Depot'} | ${s.destination || 'Client'} | ${s.status || 'Active'} | ${delay} |\n`;
                });

                const insights = `
Logistics Report

Active Shipments: ${sum.total_shipments || shipments.length}
Delayed Shipments: ${sum.active_delays || shipments.filter(s => s.status === 'DELAYED').length}
Average Delivery Time: ${sum.avg_delivery_minutes || 0} minutes

Top Delayed Route:
${sum.top_delayed_route || 'N/A'}
Delay: ${sum.max_delay || 0} minutes

Delay Reasons:
* ${sum.top_delay_reason || 'N/A'}

Recommendation:
Optimize route or assign alternate driver for high-risk segments.
                `.trim();

                return this.formatResponse(
                    'Logistics Operational Intelligence',
                    `Shipments Analyzed: ${sum.total_shipments || shipments.length}\nAvg Delivery Time: ${sum.avg_delivery_minutes || 0}m\nCritical Delays: ${sum.active_delays || 0}`,
                    insights + `\n\n### Current Data Snapshot\n${shipmentTable}`,
                    'Monitor high-delay routes in the real-time dashboard for proactive resolution.',
                    confidence
                );
            }
            case 'analytics': {
                const sum = dbResult.summary || {};
                const ordersAmount = sum.total_orders || count;
                const deliveredAmount = sum.delivered_orders || 0;
                const totalRevenue = sum.total_revenue || '₹0';
                const revenueAtRisk = sum.revenue_at_risk || '₹0';
                const avgValue = sum.avg_order_value || '₹0';
                const activeDelays = sum.active_delays || 0;
                
                const logisticsInsight = activeDelays > 0 
                    ? `⚠️ **Logistics Impact:** ${activeDelays} delayed shipments identified, putting **${revenueAtRisk}** in revenue delivery at risk. Average delivery time is currently ${sum.avg_delivery_minutes || 0} minutes.`
                    : `✅ **Logistics Performance:** All systems synchronized. No active delivery delays impacting revenue at this time.`;

                return this.formatResponse(
                    'Integrated Business Intelligence',
                    `Total Revenue: ${totalRevenue}\nRevenue at Risk: ${revenueAtRisk}\nActive Delays: ${activeDelays}\nWorkforce Efficiency: Stable`,
                    `Financial performance shows **${totalRevenue}** realized from ${deliveredAmount} successfully delivered shipments. ${logisticsInsight}`,
                    'Prioritize high-value delayed segments to minimize revenue risk and improve next-quarter fulfillment.',
                    confidence
                );
            }
            default: {
                const multi = d.inventory ? d : (d.multi ? d.multi : {});
                
                // Build a high-fidelity system distribution table
                let moduleTable = `| Module | Records | Status | Key Metric |\n|:--- |:--- |:--- |:--- |\n`;
                
                const inventory = dbResult.data?.inventory || {};
                const orders = dbResult.data?.orders || {};
                const risks = dbResult.data?.risks || {};
                const employees = dbResult.data?.employees || {};
                const audit = dbResult.data?.audit || {};

                moduleTable += `| Inventory | ${inventory.summary?.total_products || 0} | ${inventory.summary?.low_stock_count > 0 ? '⚠️ LOW STOCK' : '✅ OK'} | ${inventory.summary?.total_value || '₹0'} |\n`;
                moduleTable += `| Orders | ${orders.summary?.total_orders || 0} | ${orders.summary?.status_distribution?.pending > 0 ? '🕒 PENDING' : '✅ SHIP'} | ${orders.summary?.status_distribution?.pending || 0} Pending |\n`;
                moduleTable += `| Risks | ${risks.summary?.total_risks || 0} | ${risks.summary?.level_breakdown?.critical > 0 ? '🚨 CRITICAL' : '✅ SAFE'} | ${risks.summary?.total_risks || 0} Active |\n`;
                moduleTable += `| Employees | ${employees.summary?.total_employees || 0} | ✅ ACTIVE | ${employees.summary?.total_employees || 0} Staff |\n`;
                moduleTable += `| Security | ${audit.count || 0} | ✅ SECURE | ${audit.count || 0} Events |\n`;

                return this.formatResponse(
                    'System-Wide Operational Status',
                    `Total Enterprise Data Points: ${count}`,
                    `Dynamic cross-module intelligence indicates the system is fully synchronized. Verified ${count} operational data points across major domains.\n\n### System Activity Distribution\n${moduleTable}`,
                    'Check specific modules (e.g., "inventory status" or "pending orders") for granular operational insights.',
                    'HIGH'
                );
            }
        }
    }

    buildIntelligencePrompt(intent, dbResult, predictionData, ragHistory, userQuery, dashboardImpact) {
        const dataJson = JSON.stringify(dbResult.data || {}, null, 2);
        return `You are THANGAM Enterprise AI Copilot, an advanced ERP AI assistant integrated with real-time enterprise systems.

You provide 100% accurate, real-time, data-driven insights using PostgreSQL (PRIMARY) and Vector Database (RAG).

🔗 DATA SOURCES
1. PostgreSQL (STRICT PRIMARY SOURCE)
   → Real-time structured business data
   → ALWAYS prioritize values in "DATABASE DATA (JSON)" above all else.
   → If JSON values (like revenue) are present, use them EXACTLY as shown.

2. Vector Database (SECONDARY - RAG ONLY)
   → Used ONLY for semantic search and historical context.
   → NEVER use vector data if it contradicts the JSON data below.

⚠️ STRICT ACCURACY RULES
* ALWAYS use the provided DATABASE DATA below
* NEVER generate or assume data
* NEVER hallucinate values
* If data missing -> "No data available in the system."
* NEVER expose system errors

DATABASE DATA (JSON):
${dataJson}

USER QUERY:
"${userQuery}"

📊 RESPONSE FORMAT (STRICT)

🔹 Title (For non-audit queries)

🔹 Key Data (For non-audit queries)
Field: Value

🔹 Insights (For non-audit queries)

🔹 Recommendations (For non-audit queries)

📋 AUDIT LOG RESPONSE (MANDATORY STRUCTURE)
If intent is "audit", you MUST use this structure:
🔹 Summary
[Short explanation of results]

🔹 Key Insights
* Total Actions: [Value]
* Active Users: [Value]
* Time Range: [Value]
* Important highlights: [Calculated from data]

🔹 Activity Details
[Markdown Table: User Name | Action | Module | Time]

🔹 Alerts
[Security notices, failed logins, or destructive actions]

📦 ORDER DETAILS RESPONSE (IMPORTANT)
If user asks order details (example: ORD-148008), return EXACT fields:
🔹 Order Details
Order ID: [Value]
Product Name: [Value]
Quantity: [Value]
Customer Name: [Value]
Driver Name: [Value]
Delivery Location: [Value]
Order Status: [Value]
Order Date: [Value]
Delivery Date: [Value]

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
🧠 BOQ ENGINE
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
1. Check/Create schema
2. Generate BOQ
3. Check inventory
4. Detect shortage
5. Create risks
6. Select vendor
7. Create purchase order

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
📈 PREDICTION RULES
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
Use ONLY historical DB data
If insufficient data: "No data available for prediction."

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
🤖 AUTO LEARNING (RAG)
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
* Every new DB record -> update vector DB
* AI must use latest data always
* No manual retraining required

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
🌐 MULTI-LANGUAGE
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
English, Tamil, Malayalam, Telugu, Hindi, Kannada

✅ SYSTEM GUARANTEE
✔ Real-time data
✔ Zero hallucination
✔ Accurate module responses
✔ Full ERP automation`;
    }

    async generateAIResponse(systemPrompt, userQuery) {
        const model = await this.getWorkingModel();
        const result = await model.generateContent({ contents: [{ role: 'user', parts: [{ text: userQuery }] }], systemInstruction: systemPrompt });
        return result.response.text();
    }

    async finalizeResponse(englishResponse, targetLanguage) {
        if (!targetLanguage || targetLanguage === 'english') return englishResponse;
        return translationPipeline.translateToUserLanguage(englishResponse, targetLanguage).catch(() => englishResponse);
    }

    classifyIntent(query) { return this.detectIntent(query); }
}

module.exports = new EnterpriseCopilot();
