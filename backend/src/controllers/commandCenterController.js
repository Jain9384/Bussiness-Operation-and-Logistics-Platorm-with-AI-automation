/**
 * Command Center Controller
 * Provides the initial bootstrap data for the Unified Operations Command Center UI.
 */
const { Order, Inventory, Employee, Customer } = require('../models');
const riskEngine = require('../services/unifiedRiskEngine');
const { Op, Sequelize } = require('sequelize');

exports.getCommandCenterState = async (req, res) => {
    try {
        // Ensure engine is running (in a prod app, this might be in a worker/startup script)
        if (!riskEngine.isRunning) {
            riskEngine.startEngine();
        }

        const activeOrders = await Order.findAll({
            // Fetch all recent orders to ensure dashboard is populated
            limit: 50,
            order: [['created_at', 'DESC']],
            include: [{ model: Customer, as: 'customer', attributes: ['first_name', 'last_name', 'email', 'company_name'] }]
        });

        // 2. Fetch Inventory Health (items near reorder point)
        const inventoryStockouts = await Inventory.findAll({
            where: { available_quantity: { [Op.lte]: require('sequelize').literal('"reorder_threshold"') } },
            limit: 20
        });

        // 3. Fetch Active Employees
        const activeEmployees = await Employee.findAll({
            where: { availability_status: 'available' },
            limit: 50
        });

        // 4. Get Latest Risk Engine Synthesis
        const currentRiskState = riskEngine.getLastState();

        return res.status(200).json({
            success: true,
            data: {
                orders: activeOrders,
                inventoryAlerts: inventoryStockouts,
                employees: activeEmployees,
                riskState: currentRiskState || { alertLevel: 'NOMINAL', score: 0 }
            }
        });

    } catch (error) {
        console.error('Command Center Initialization Error:', error);
        return res.status(500).json({ success: false, message: 'Failed to bootstrap Command Center', error: error.message, stack: error.stack });
    }
};

exports.triggerAction = async (req, res) => {
    try {
        const { action, module } = req.body;
        // Broadcast manual action via Event Bus to sync state
        const eventBus = require('../services/operationsEventBus');
        eventBus.broadcastToClients('MANUAL_ACTION', { action, module, timestamp: new Date() });

        return res.status(200).json({ success: true, message: `Action '${action}' executed on ${module}` });
    } catch (error) {
        return res.status(500).json({ success: false, message: error.message });
    }
};
