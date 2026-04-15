const { Order, Inventory, InventoryAsset, Employee, Risk, Customer, Supplier, SupplierPerformance, StockMovement, RevenueRecord, Shipment, DeliveryRisk, LowStockAlert, sequelize } = require('../models');
const { Op } = require('sequelize');
const openWeatherService = require('./openWeatherService');
const googleMapsService = require('./googleMapsService');

/**
 * Enterprise RAG Service v3 — Schema-Corrected
 * All field references verified against actual Sequelize models.
 */
class EnterpriseRAG {

    async fetchContext(intent, query) {
        console.log(`[RAG] Fetching context for intent: ${intent} | Query: "${query}"`);
        try {
            switch (intent) {
                case 'inventory_intelligence':
                    return await this.fetchInventoryContext(query);
                case 'order_intelligence':
                    return await this.fetchOrderContext(query);
                case 'order_delay':
                    return await this.fetchOrderDelayContext(query);
                case 'employee_intelligence':
                    return await this.fetchEmployeeContext(query);
                case 'risk_monitoring':
                    return await this.fetchRiskContext(query);
                case 'supplier_intelligence':
                    return await this.fetchSupplierContext(query);
                case 'sales_intelligence':
                    return await this.fetchSalesContext(query);
                case 'shipment_intelligence':
                    return await this.fetchShipmentContext(query);
                case 'audit_intelligence':
                    return await this.fetchAuditContext(query);
                case 'construction_estimation':
                    return await this.fetchConstructionContext(query);
                case 'order_risk_intelligence':
                    return await this.fetchOrderRiskIntelligence(query);
                case 'dashboard_auto':
                    return await this.fetchDashboardContext(query);
                default:
                    return await this.fetchGeneralContext();
            }
        } catch (error) {
            console.error('[RAG] Fetch Error:', error.message);
            return null;
        }
    }

    // ─── INVENTORY ──────────────────────────────────────────────
    async fetchInventoryContext(query) {
        try {
            // Pivot to construction materials (inventory_assets table)
            const totalProducts = await InventoryAsset.count();
            const stats = await InventoryAsset.findAll({
                attributes: [
                    [sequelize.fn('SUM', sequelize.col('quantity')), 'total_units'],
                    [sequelize.fn('SUM', sequelize.literal('quantity * price')), 'total_value']
                ],
                raw: true
            });

            const inventory = await InventoryAsset.findAll({
                attributes: ['id', 'asset_name', 'sku', 'quantity', 'critical_threshold', 'price', 'depot', 'unit'],
                order: [['quantity', 'ASC']],
                limit: 50,
                raw: true
            });

            const totalUnits = parseInt(stats[0].total_units, 10) || 0;
            const totalValue = parseFloat(stats[0].total_value) || 0.0;

            // Low stock items (quantity below critical_threshold)
            const lowStockItems = inventory.filter(i => (i.quantity || 0) <= (i.critical_threshold || 10));

            return {
                type: 'inventory_intelligence',
                data: {
                    summary: {
                        total_products: totalProducts,
                        total_units: totalUnits,
                        total_value_currency: `₹${totalValue.toLocaleString('en-IN')}`,
                        total_value_number: totalValue.toFixed(2)
                    },
                    products: inventory.map(item => ({
                        ID: item.id,
                        Name: item.asset_name,
                        SKU: item.sku,
                        Stock: item.quantity,
                        Price: `₹${item.price}`,
                        Unit: item.unit,
                        Depot: item.depot
                    })),
                    low_stock_items: lowStockItems
                },
                source: 'PostgreSQL: inventory_assets (Construction Materials Pivot)',
                fetched_at: new Date().toISOString()
            };
        } catch (error) {
            console.error('[RAG] Internal Inventory Asset Fetch Error:', error.message);
            return null;
        }
    }

    // ─── ORDERS ─────────────────────────────────────────────────
    async fetchOrderContext(query) {
        const orders = await Order.findAll({
            attributes: ['order_id', 'order_number', 'customer_name', 'customer_email', 'order_date', 'required_date', 'expected_delivery', 'actual_delivery', 'location', 'supplier_id', 'total_amount', 'status', 'priority', 'shipping_method', 'tracking_number'],
            order: [['order_date', 'DESC']],
            limit: 40,
            raw: true
        });

        // Count by status
        const statusCounts = {};
        orders.forEach(o => {
            statusCounts[o.status] = (statusCounts[o.status] || 0) + 1;
        });

        // Delayed orders: orders that have expected_delivery in the past but are NOT delivered
        const now = new Date();
        const delayedOrders = orders.filter(o => {
            if (o.status === 'delivered' || o.status === 'cancelled') return false;
            if (o.expected_delivery && new Date(o.expected_delivery) < now) return true;
            if (o.required_date && new Date(o.required_date) < now) return true;
            return false;
        });

        // Heatmap summary
        const heatmap = {};
        delayedOrders.forEach(o => {
            const loc = o.location || 'Unknown';
            heatmap[loc] = (heatmap[loc] || 0) + 1;
        });

        return {
            type: 'orders',
            data: orders,
            status_distribution: statusCounts,
            total_orders: orders.length,
            delayed_orders: delayedOrders.map(o => ({ order_number: o.order_number, location: o.location, expected_delivery: o.expected_delivery, status: o.status })),
            delayed_count: delayedOrders.length,
            delay_heatmap: heatmap,
            anomalies: delayedOrders.length > 0 ? [{
                message: `${delayedOrders.length} order(s) are delayed or overdue`,
                severity: 'CRITICAL',
                locations: heatmap
            }] : [],
            source: 'PostgreSQL table: orders',
            fetched_at: new Date().toISOString()
        };
    }

    // ─── ORDER DELAYS (ENTERPRISE SYSTEM) ───────────────────────
    async fetchOrderDelayContext(query) {
        const orderController = require('../controllers/orderController');
        
        // Mock req, res to capture the JSON response from controllers directly!
        const delayedOrdersParams = { query: {} };
        const heatmapParams = { query: {} };
        const supplierPerformanceParams = { query: {} };

        // Helper to extract JSON from controller response
        const fetchFromController = async (controllerFn, req) => {
            let resultData;
            const res = { json: (data) => { resultData = data; }, status: () => res };
            await controllerFn(req, res);
            return resultData?.data || [];
        };

        const supplierController = require('../controllers/supplierController');

        const [delayedOrders, delayHeatmap, supplierPerformance] = await Promise.all([
            fetchFromController(orderController.getDelayedOrders, delayedOrdersParams),
            fetchFromController(orderController.getDelayHeatmap, heatmapParams),
            fetchFromController(supplierController.getSupplierPerformance, supplierPerformanceParams)
        ]);

        return {
            type: 'order_delay',
            data: {
                delayed_orders: delayedOrders.map(o => ({
                    order_number: o.order_number,
                    customer: o.customer ? o.customer.first_name + ' ' + (o.customer.last_name || '') : 'Unknown',
                    expected_delivery: o.expected_delivery,
                    location: o.location,
                    supplier_id: o.supplier_id
                })),
                delay_heatmap: delayHeatmap,
                supplier_performance: supplierPerformance.map(s => ({
                    supplier_name: s.name,
                    location: s.location,
                    total_orders: s.total_orders,
                    on_time_percentage: s.on_time_percentage + '%'
                }))
            },
            total_delays: delayedOrders.length,
            anomalies: delayedOrders.length > 0 ? [{
                message: `CRITICAL: ${delayedOrders.length} orders are actively delayed!`,
                severity: 'CRITICAL',
                locations: delayHeatmap
            }] : [],
            source: 'Enterprise Delay API (Orders, Suppliers, Heatmap)',
            fetched_at: new Date().toISOString()
        };
    }

    // ─── EMPLOYEES ──────────────────────────────────────────────
    async fetchEmployeeContext(query) {
        console.log(`[DEBUG] RAG fetchEmployeeContext query: "${query}"`);
        try {
            const employeeController = require('../controllers/employeeController');
            const lowerQuery = (query || '').toLowerCase();
            
            // 1. Check for Employee ID (e.g., EMP005)
            const idMatch = lowerQuery.match(/\bemp\d{3}\b/i);
            if (idMatch) {
                const empCode = idMatch[0].toUpperCase();
                const result = await sequelize.query(
                    "SELECT * FROM employees WHERE UPPER(employee_code) = :code",
                    { replacements: { code: empCode }, type: sequelize.QueryTypes.SELECT }
                );
                
                if (result.length > 0) {
                    const emp = result[0];
                    // Also get AGI insights for this specific employee
                    const agiHRService = require('./agiHRService');
                    const insights = await agiHRService.generateInsights(emp.employee_id).catch(() => null);

                    return {
                        type: 'employee_specific',
                        data: {
                            employee_details: {
                                employee_id: emp.employee_code,
                                full_name: emp.first_name + " " + emp.last_name,
                                email: emp.email,
                                role: emp.job_title || emp.position,
                                department: emp.department,
                                status: emp.status,
                                salary: emp.salary ? `₹${Number(emp.salary).toLocaleString('en-IN')}` : 'Not Set'
                            },
                            insights: insights
                        },
                        source: `PostgreSQL Lookup: ${emp.employee_code}`,
                        fetched_at: new Date().toISOString()
                    };
                }
            }

            // 2. Fallback to General Report
            const employeeData = await employeeController.getInternalReport();

            if (!employeeData || !employeeData.table || employeeData.table.length === 0) {
                return null;
            }

            return {
                type: 'employee_intelligence',
                data: {
                    employee_report_table: employeeData.table,
                    suggested_text_response: employeeData.formatted_string
                },
                source: 'PostgreSQL table: employees (Personnel Report)',
                fetched_at: new Date().toISOString()
            };
        } catch (error) {
            console.error('[RAG] Internal Employee Fetch Error:', error.message);
            return null;
        }
    }

    // ─── RISKS ──────────────────────────────────────────────────
    async fetchRiskContext(query) {
        const risks = await Risk.findAll({
            where: { status: 'active' },
            attributes: ['id', 'order_id', 'product_id', 'risk_type', 'risk_level', 'risk_score', 'reason', 'suggested_action', 'status', 'created_at'],
            order: [['created_at', 'DESC']],
            limit: 20,
            raw: true
        });

        if (risks.length === 0) {
            return {
                type: 'risks_empty',
                data: "No active risks found",
                source: 'PostgreSQL tables: risks',
                fetched_at: new Date().toISOString()
            };
        }

        const deliveryRisks = await DeliveryRisk.findAll({
            order: [['created_at', 'DESC']],
            limit: 10,
            raw: true
        }).catch(() => []);

        // Risk level breakdown
        const levelCounts = {};
        risks.forEach(r => {
            const level = (r.risk_level || 'unknown').toLowerCase();
            levelCounts[level] = (levelCounts[level] || 0) + 1;
        });

        return {
            type: 'risks',
            data: risks,
            delivery_risks: deliveryRisks,
            risk_level_breakdown: levelCounts,
            total_risks: risks.length,
            critical_risks: risks.filter(r => (r.risk_level || '').toLowerCase() === 'critical' || parseFloat(r.risk_score) >= 8),
            source: 'PostgreSQL tables: risks, delivery_risks',
            fetched_at: new Date().toISOString()
        };
    }

    // ─── SUPPLIERS ──────────────────────────────────────────────
    async fetchSupplierContext(query) {
        const suppliers = await Supplier.findAll({
            attributes: ['supplier_id', 'supplier_code', 'name', 'category', 'contact_name', 'email', 'phone', 'rating', 'status'],
            limit: 20,
            raw: true
        }).catch(() => []);

        const performance = await SupplierPerformance.findAll({
            order: [['created_at', 'DESC']],
            limit: 15,
            raw: true
        }).catch(() => []);

        return {
            type: 'suppliers',
            data: suppliers,
            performance_records: performance,
            total_suppliers: suppliers.length,
            source: 'PostgreSQL tables: suppliers, supplier_performance',
            fetched_at: new Date().toISOString()
        };
    }

    // ─── SALES ──────────────────────────────────────────────────
    async fetchSalesContext(query) {
        // Get delivered orders for revenue data
        const sixMonthsAgo = new Date();
        sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);

        const salesOrders = await Order.findAll({
            where: {
                status: 'delivered',
                order_date: { [Op.gte]: sixMonthsAgo }
            },
            attributes: ['order_id', 'order_number', 'customer_name', 'total_amount', 'order_date'],
            order: [['order_date', 'DESC']],
            raw: true
        }).catch(() => []);

        const totalRevenue = salesOrders.reduce((sum, o) => sum + parseFloat(o.total_amount || 0), 0);

        const revenue = await RevenueRecord.findAll({
            order: [['created_at', 'DESC']],
            limit: 30,
            raw: true
        }).catch(() => []);

        return {
            type: 'sales',
            data: { revenue_records: revenue, delivered_orders: salesOrders },
            total_6_month_revenue: totalRevenue.toFixed(2),
            order_count: salesOrders.length,
            source: 'PostgreSQL tables: orders (delivered), revenue_records',
            fetched_at: new Date().toISOString()
        };
    }

    // ─── SHIPMENTS ──────────────────────────────────────────────
    async fetchShipmentContext(query) {
        const shipments = await Shipment.findAll({
            order: [['created_at', 'DESC']],
            limit: 15,
            raw: true
        }).catch(() => []);

        return {
            type: 'shipments',
            data: shipments,
            total_shipments: shipments.length,
            source: 'PostgreSQL table: shipments',
            fetched_at: new Date().toISOString()
        };
    }

    // ─── AUDIT LOGS ─────────────────────────────────────────────
    async fetchAuditContext(query) {
        const { AuditLog } = require('../models');
        const logs = await AuditLog.findAll({
            order: [['timestamp', 'DESC']],
            limit: 20,
            raw: true
        }).catch(() => []);

        return {
            type: 'audit',
            data: logs,
            total_count: logs.length,
            source: 'PostgreSQL table: audit_logs',
            fetched_at: new Date().toISOString()
        };
    }

    async fetchConstructionContext(query) {
        // Extract parameters dynamically
        const sqftMatch = query.match(/(\d+)\s*(?:sqft|sft|square feet|sq ft|sq\. ft\.)/i);
        const sqft = sqftMatch ? parseInt(sqftMatch[1]) : null;

        if (!sqft) {
            console.warn(`[RAG] Failed to extract sqft from query: "${query}"`);
            return null; // Let Copilot handle "Data not available"
        }

        console.log(`[RAG] Generating BOQ for ${sqft} sqft...`);

        try {
            // New Auto Connection to BOQ Core Engine
            const { generateBOQ } = require('./boqService');
            const boqData = await generateBOQ(sqft, "AI Generated BOQ");

            // Vector DB Integration (RAG)
            try {
                const { KnowledgeBase } = require('../models');
                const hybridSearchService = require('./hybridSearchService');
                const kbRecord = await KnowledgeBase.create({
                    title: `BOQ for ${sqft} sqft house`,
                    content: JSON.stringify(boqData),
                    category: 'BOQ'
                });
                await hybridSearchService.indexDocument('knowledge_base', kbRecord.id, JSON.stringify(boqData));
            } catch (err) {
                console.error('[RAG] Vector DB Store Error:', err);
            }

            return {
                type: 'construction_estimation',
                data: {
                    estimated_materials_table: boqData.result,
                    summary: {
                        subtotal: boqData.subtotal,
                        tax: boqData.tax,
                        total: boqData.grandTotal
                    },
                    parameters: { sqft }
                },
                source: 'PostgreSQL Tables: material_usage_master, inventory, boq',
                fetched_at: new Date().toISOString()
            };
        } catch (error) {
            console.error('[RAG] BOQ Fetch Error:', error.message);
            return null;
        }
    }

    async fetchOrderRiskIntelligence(query) {
        try {
            const riskIntelligenceService = require('./riskIntelligenceService');
            // Extract order ID if any
            const orderIdMatch = query.match(/order\s*[#:]?\s*(ORD-\d+-\d+|\d+)/i);
            const orderId = orderIdMatch ? orderIdMatch[1] : null;
            
            const results = await riskIntelligenceService.analyzeOrderRisks(orderId ? [orderId] : [], 10);
            return {
                type: 'order_risk_intelligence',
                data: results,
                source: 'ENTERPRISE RISK INTELLIGENCE ENGINE (Real-Time)',
                fetched_at: new Date().toISOString()
            };
        } catch (error) {
            console.error('[RAG] Risk Fetch Error:', error.message);
            return null;
        }
    }

    async fetchDashboardContext(query) {
        try {
            const [
                inventory,
                orders,
                risks,
                employees,
                weather,
                traffic
            ] = await Promise.all([
                this.fetchInventoryContext(query),
                this.fetchOrderContext(query),
                this.fetchRiskContext(query),
                this.fetchEmployeeContext(query),
                openWeatherService.getWeatherRisk('Chennai'), // Default region
                googleMapsService.getTrafficRisk('Warehouse A', 'Chennai Port') // Example route
            ]);

            return {
                type: 'dashboard_auto',
                data: {
                    operational_summary: {
                        total_orders: orders?.total_orders || 0,
                        active_deliveries: (orders?.data || []).filter(o => o.status !== 'delivered').length,
                        high_risk_orders: risks?.critical_risks?.length || 0,
                        available_drivers: employees?.data?.employee_report_table ? employees.data.employee_report_table.filter(e => e.department === 'Logistics' && e.status === 'active').length : 0,
                        low_stock_items: inventory?.data?.low_stock_items?.length || 0
                    },
                    risks: risks?.data || [],
                    weather: weather || { condition: 'Unknown', risk_level: 'Low' },
                    traffic: traffic || { status: 'Normal', delay_minutes: 0 },
                    drivers: employees?.data?.employee_report_table ? employees.data.employee_report_table.filter(e => e.department === 'Logistics') : [],
                    inventory: inventory?.data?.summary || { total_products: 0, total_units: 0, total_value_currency: '₹0' }
                },
                source: 'Aggregated Enterprise RAG Engine',
                fetched_at: new Date().toISOString()
            };
        } catch (error) {
            console.error('[RAG] Dashboard Fetch Error:', error.message);
            return null;
        }
    }
    async fetchGeneralContext() {
        const totalInventory = await Inventory.count().catch(() => 0);
        const lowStock = await Inventory.count({ where: { current_stock: { [Op.lte]: require('sequelize').literal('"reorder_threshold"') } } }).catch(async () => {
            // Fallback if col comparison doesn't work
            return await Inventory.count({ where: { current_stock: { [Op.lt]: 50 } } }).catch(() => 0);
        });
        const totalOrders = await Order.count().catch(() => 0);
        const activeOrders = await Order.count({ where: { status: { [Op.notIn]: ['delivered', 'cancelled'] } } }).catch(() => 0);
        const totalRisks = await Risk.count().catch(() => 0);
        const totalEmployees = await Employee.count().catch(() => 0);
        const totalSuppliers = await Supplier.count().catch(() => 0);

        return {
            type: 'general_pulse',
            data: {
                total_inventory_items: totalInventory,
                low_stock_items: lowStock,
                total_orders: totalOrders,
                active_orders: activeOrders,
                total_risks: totalRisks,
                total_employees: totalEmployees,
                total_suppliers: totalSuppliers
            },
            source: 'PostgreSQL tables: inventory, orders, risks, employees, suppliers',
            fetched_at: new Date().toISOString()
        };
    }
}

module.exports = new EnterpriseRAG();
