const { Order, Inventory, ProductRiskAssessment, Shipment, User } = require('../models');
const { Op } = require('sequelize');
const axios = require('axios');
const jwt = require('jsonwebtoken');

// Helper to generate a system token for AI API calls
const getSystemToken = () => {
    return jwt.sign(
        { id: 1, uid: 1, role: 'admin', email: 'system@ai.agent' }, 
        process.env.JWT_SECRET || 'secret', 
        { expiresIn: '1h' }
    );
};

/**
 * Tool Registry for Agentic AI Workflows
 * 
 * Registers and manages available tools that the AI agent can use
 * to interact with the logistics platform and retrieve data.
 */
class ToolRegistry {
    constructor() {
        this.tools = new Map();
        this.registerDefaultTools();
    }

    /**
     * Register a new tool
     */
    registerTool(name, description, parameters, executor) {
        this.tools.set(name, {
            name,
            description,
            parameters,
            executor,
            usageCount: 0,
            lastUsed: null
        });
    }

    /**
     * Execute a tool by name
     */
    async executeTool(name, params = {}) {
        const tool = this.tools.get(name);

        if (!tool) {
            throw new Error(`Tool '${name}' not found in registry`);
        }

        try {
            const startTime = Date.now();
            const result = await tool.executor(params);
            const duration = Date.now() - startTime;

            // Update usage statistics
            tool.usageCount++;
            tool.lastUsed = new Date();

            return {
                success: true,
                toolName: name,
                result,
                executionTime: duration
            };
        } catch (error) {
            console.error(`Error executing tool '${name}':`, error);
            return {
                success: false,
                toolName: name,
                error: error.message
            };
        }
    }

    /**
     * Get tool metadata for agent planning
     */
    getToolMetadata(name) {
        const tool = this.tools.get(name);
        if (!tool) return null;

        return {
            name: tool.name,
            description: tool.description,
            parameters: tool.parameters
        };
    }

    /**
     * List all available tools
     */
    listTools() {
        return Array.from(this.tools.values()).map(tool => ({
            name: tool.name,
            description: tool.description,
            parameters: tool.parameters,
            usageCount: tool.usageCount,
            lastUsed: tool.lastUsed
        }));
    }

    /**
     * Register default logistics tools
     */
    registerDefaultTools() {
        // Tool: Get Order Details
        this.registerTool(
            'get_order_details',
            'Retrieve detailed information about a specific order by ID',
            {
                orderId: { type: 'number', required: true, description: 'Order ID to fetch' }
            },
            async ({ orderId }) => {
                const order = await Order.findByPk(orderId, {
                    include: ['customer', 'items']
                });
                return order || { error: 'Order not found' };
            }
        );

        // Tool: Search Orders
        this.registerTool(
            'search_orders',
            'Search orders by status, date range, or customer',
            {
                status: { type: 'string', required: false, description: 'Order status filter' },
                startDate: { type: 'date', required: false, description: 'Start date for filtering' },
                endDate: { type: 'date', required: false, description: 'End date for filtering' },
                limit: { type: 'number', required: false, default: 50, description: 'Maximum results' }
            },
            async ({ status, startDate, endDate, limit = 50 }) => {
                const where = {};
                if (status) where.status = status;
                if (startDate || endDate) {
                    where.order_date = {};
                    if (startDate) where.order_date[Op.gte] = new Date(startDate);
                    if (endDate) where.order_date[Op.lte] = new Date(endDate);
                }

                const orders = await Order.findAll({
                    where,
                    limit,
                    order: [['order_date', 'DESC']]
                });
                return orders;
            }
        );

        // Tool: Check Inventory Stock
        this.registerTool(
            'check_inventory',
            'Check current stock levels for products',
            {
                productId: { type: 'number', required: false, description: 'Specific product ID' },
                lowStockOnly: { type: 'boolean', required: false, default: false }
            },
            async ({ productId, lowStockOnly = false }) => {
                const where = {};
                if (productId) where.product_id = productId;
                if (lowStockOnly) where.quantity = { [Op.lt]: 50 };

                const inventory = await Inventory.findAll({ where });
                return inventory;
            }
        );

        // Tool: Get Risk Assessments
        this.registerTool(
            'get_risk_assessments',
            'Retrieve product risk assessments and alerts',
            {
                severity: { type: 'string', required: false, description: 'Filter by severity: low, medium, high, critical' },
                productId: { type: 'number', required: false }
            },
            async ({ severity, productId }) => {
                const where = {};
                if (severity) where.risk_level = severity;
                if (productId) where.product_id = productId;

                const risks = await ProductRiskAssessment.findAll({
                    where,
                    order: [['created_at', 'DESC']],
                    limit: 100
                });
                return risks;
            }
        );

        // Tool: Get Shipment Status
        this.registerTool(
            'get_shipment_status',
            'Track shipment status and location',
            {
                shipmentId: { type: 'number', required: true, description: 'Shipment ID to track' }
            },
            async ({ shipmentId }) => {
                const shipment = await Shipment.findByPk(shipmentId);
                return shipment || { error: 'Shipment not found' };
            }
        );

        // Tool: Calculate Delayed Orders
        this.registerTool(
            'calculate_delayed_orders',
            'Find orders that are delayed past their expected delivery date',
            {
                days: { type: 'number', required: false, default: 0, description: 'Days past expected delivery' }
            },
            async ({ days = 0 }) => {
                const delayedOrders = await Order.findAll({
                    where: {
                        status: { [Op.notIn]: ['delivered', 'cancelled'] },
                        expected_delivery: {
                            [Op.lt]: new Date(Date.now() - days * 24 * 60 * 60 * 1000)
                        }
                    }
                });
                return {
                    count: delayedOrders.length,
                    orders: delayedOrders
                };
            }
        );

        // Tool: Aggregate Statistics
        this.registerTool(
            'aggregate_statistics',
            'Calculate aggregate statistics for orders, inventory, or revenue',
            {
                metric: { type: 'string', required: true, description: 'Metric to calculate: total_orders, avg_order_value, total_revenue' },
                period: { type: 'string', required: false, default: '7days', description: 'Time period: 7days, 30days, 90days' }
            },
            async ({ metric, period = '7days' }) => {
                const daysMap = { '7days': 7, '30days': 30, '90days': 90 };
                const days = daysMap[period] || 7;
                const startDate = new Date(Date.now() - days * 24 * 60 * 60 * 1000);

                let result = {};

                if (metric === 'total_orders') {
                    const count = await Order.count({
                        where: { order_date: { [Op.gte]: startDate } }
                    });
                    result = { total_orders: count, period };
                } else if (metric === 'avg_order_value' || metric === 'total_revenue') {
                    const orders = await Order.findAll({
                        where: { order_date: { [Op.gte]: startDate } },
                        attributes: ['total_amount']
                    });
                    const total = orders.reduce((sum, o) => sum + parseFloat(o.total_amount || 0), 0);
                    result = {
                        total_revenue: total,
                        avg_order_value: orders.length > 0 ? total / orders.length : 0,
                        period
                    };
                }

                return result;
            }
        );

        // Tool: Get User Info
        this.registerTool(
            'get_user_info',
            'Retrieve user account information',
            {
                userId: { type: 'number', required: true, description: 'User ID' }
            },
            async ({ userId }) => {
                const user = await User.findByPk(userId, {
                    attributes: ['id', 'name', 'email', 'role', 'created_at']
                });
                return user || { error: 'User not found' };
            }
        );

        // Tool: Search Products
        this.registerTool(
            'search_products',
            'Search for products in inventory by name or category',
            {
                query: { type: 'string', required: true, description: 'Search query' },
                limit: { type: 'number', required: false, default: 20 }
            },
            async ({ query, limit = 20 }) => {
                const products = await Inventory.findAll({
                    where: {
                        product_name: { [Op.iLike]: `%${query}%` }
                    },
                    limit
                });
                return products;
            }
        );

        // Tool: Calculate Metrics
        this.registerTool(
            'calculate_metrics',
            'Calculate various operational metrics',
            {
                metricType: { type: 'string', required: true, description: 'Type: on_time_delivery, fulfillment_rate, stockout_rate' }
            },
            async ({ metricType }) => {
                if (metricType === 'on_time_delivery') {
                    const total = await Order.count({ where: { status: 'delivered' } });
                    const onTime = await Order.count({
                        where: {
                            status: 'delivered',
                            delivered_at: { [Op.lte]: require('sequelize').literal('"expected_delivery"') }
                        }
                    });
                    return {
                        metric: 'on_time_delivery',
                        percentage: total > 0 ? (onTime / total * 100).toFixed(2) : 0,
                        total_delivered: total,
                        on_time: onTime
                    };
                }
                return { error: 'Metric type not implemented' };
            }
        );

        // Tool: Create Order via API
        this.registerTool(
            'create_order',
            'Create a new logistics order. This guarantees the order is stored in PostgreSQL and synced to the UI in real-time.',
            {
                customer_id: { type: 'number', required: true, description: 'Customer ID making the order' },
                items: { type: 'array', required: true, description: 'Array of inventory items: [{ sku: string, quantity: number, unit_price: number, inventory_item_id: number }]' },
                shipping_address: { type: 'object', required: false, description: '{ street, city, state, zip }' },
                priority: { type: 'string', required: false, default: 'normal', description: 'low, normal, high, urgent' }
            },
            async (payload) => {
                try {
                    const token = getSystemToken();
                    // Internal loopback to trigger unified Audit & Sockets
                    const response = await axios.post(
                        `http://localhost:${process.env.PORT || 5002}/api/orders`, 
                        payload,
                        { headers: { Authorization: `Bearer ${token}` } }
                    );
                    return response.data;
                } catch (error) {
                    return { error: error.response?.data || error.message };
                }
            }
        );

        // Tool: Add Inventory via API
        this.registerTool(
            'add_inventory',
            'Add a new inventory item to the warehouse. This ensures the item is tracked in Postgres and UI sockets fire.',
            {
                product_name: { type: 'string', required: true },
                sku: { type: 'string', required: true },
                category: { type: 'string', required: true },
                quantity: { type: 'number', required: true },
                unit_price: { type: 'number', required: true },
                warehouse_location: { type: 'string', required: true },
                supplier_id: { type: 'number', required: false }
            },
            async (payload) => {
                try {
                    const token = getSystemToken();
                    // Internal loopback
                    const response = await axios.post(
                        `http://localhost:${process.env.PORT || 5002}/api/inventory`, 
                        payload,
                        { headers: { Authorization: `Bearer ${token}` } }
                    );
                    return response.data;
                } catch (error) {
                    return { error: error.response?.data || error.message };
                }
            }
        );

        // Tool: Add Employee via API
        this.registerTool(
            'add_employee',
            'Add a new employee to the organization. This ensures the employee is tracked in Postgres and AI systems.',
            {
                employee_code: { type: 'string', required: true },
                first_name: { type: 'string', required: true },
                last_name: { type: 'string', required: true },
                email: { type: 'string', required: true },
                department: { type: 'string', required: true },
                job_title: { type: 'string', required: true },
                employment_type: { type: 'string', required: false, default: 'full_time' },
                salary: { type: 'number', required: false }
            },
            async (payload) => {
                try {
                    const token = getSystemToken();
                    const response = await axios.post(
                        `http://localhost:${process.env.PORT || 5002}/api/employees`, 
                        payload,
                        { headers: { Authorization: `Bearer ${token}` } }
                    );
                    return response.data;
                } catch (error) {
                    return { error: error.response?.data || error.message };
                }
            }
        );

        // Tool: Add Risk
        this.registerTool(
            'add_risk',
            'Log a new operational risk or anomaly into the unified risk engine.',
            {
                title: { type: 'string', required: true },
                description: { type: 'string', required: true },
                category: { type: 'string', required: true, description: 'E.g., Inventory, Delivery, Supplier, Security' },
                severity: { type: 'string', required: true, description: 'low, medium, high, critical' },
                probability: { type: 'number', required: false, default: 0.5 },
                impact_score: { type: 'number', required: false, default: 5.0 },
                source_module: { type: 'string', required: false, default: 'AI Agent' }
            },
            async (payload) => {
                try {
                    const { UnifiedRisk } = require('../models');
                    const risk = await UnifiedRisk.create({
                        risk_number: 'RSK-' + Math.floor(Math.random() * 10000),
                        title: payload.title,
                        description: payload.description,
                        category: payload.category,
                        severity: payload.severity,
                        probability: payload.probability || 0.5,
                        impact_score: payload.impact_score || 5.0,
                        source_module: payload.source_module || 'AI Agent',
                        status: 'active'
                    });
                    const { io } = require('../index'); 
                    if (io) io.emit('new_risk', risk);
                    return { success: true, data: risk };
                } catch (error) {
                    return { error: error.message };
                }
            }
        );

        // Tool: Update Logistics Data
        this.registerTool(
            'update_logistics',
            'Create or update logistics tracking data.',
            {
                tracking_id: { type: 'string', required: true },
                origin: { type: 'string', required: false },
                destination: { type: 'string', required: false },
                status: { type: 'string', required: true, description: 'Processing, In Transit, Delivered, Delayed' },
                current_location: { type: 'string', required: false },
                driver_name: { type: 'string', required: false },
                eta: { type: 'string', required: false }
            },
            async (payload) => {
                try {
                    const { Logistics } = require('../models');
                    let record = await Logistics.findOne({ where: { tracking_id: payload.tracking_id } });
                    if (record) {
                        await record.update(payload);
                    } else {
                        record = await Logistics.create(payload);
                    }
                    const { io } = require('../index'); 
                    if (io) io.emit('logistics_update', record);
                    return { success: true, data: record };
                } catch (error) {
                    return { error: error.message };
                }
            }
        );

        console.log('✓ Registered', this.tools.size, 'default tools');
    }
}

// Export singleton instance
module.exports = new ToolRegistry();
