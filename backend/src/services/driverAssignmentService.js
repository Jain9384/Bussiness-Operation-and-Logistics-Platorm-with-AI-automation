const { Op } = require('sequelize');
const { Employee, Order, OrderItem, sequelize } = require('../config/database');
const logger = require('../utils/logger');

/**
 * Driver Assignment Service
 * 
 * Auto-assigns the best available employee (driver) to an order.
 * Scoring: fewest active orders (60%), highest performance (30%), reliability (10%).
 * Releases drivers on delivery/cancellation.
 */
class DriverAssignmentService {

    /**
     * Auto-assign the best available driver to an order
     * @param {number} orderId 
     * @param {Object} transaction - Sequelize transaction
     * @returns {Object} - { assigned: boolean, driver: {...} | null, reason: string }
     */
    static async autoAssign(orderId, transaction = null) {
        try {
            const order = await Order.findByPk(orderId, { transaction });
            if (!order) {
                return { assigned: false, reason: 'Order not found' };
            }

            // Already assigned?
            if (order.assigned_employee_id) {
                const existing = await Employee.findByPk(order.assigned_employee_id, { transaction });
                return {
                    assigned: true,
                    driver: existing ? this.formatDriver(existing) : null,
                    reason: 'Already assigned'
                };
            }

            // Find available employees (drivers / logistics / delivery)
            const availableDrivers = await Employee.findAll({
                where: {
                    status: 'active',
                    availability_status: 'available',
                    [Op.or]: [
                        { department: { [Op.iLike]: '%delivery%' } },
                        { department: { [Op.iLike]: '%logistics%' } },
                        { department: { [Op.iLike]: '%driver%' } },
                        { department: { [Op.iLike]: '%transport%' } },
                        { department: { [Op.iLike]: '%warehouse%' } },
                        { position: { [Op.iLike]: '%driver%' } },
                        { position: { [Op.iLike]: '%delivery%' } }
                    ]
                },
                transaction
            });

            // Fallback: if no logistics employees found, try ANY available employee
            let candidates = availableDrivers;
            if (candidates.length === 0) {
                candidates = await Employee.findAll({
                    where: {
                        status: 'active',
                        availability_status: 'available'
                    },
                    limit: 10,
                    transaction
                });
            }

            if (candidates.length === 0) {
                logger.warn(`[DriverAssignment] No available drivers for order #${orderId}`);
                return { assigned: false, reason: 'No drivers available' };
            }

            // Score each candidate
            const scored = await Promise.all(candidates.map(async (emp) => {
                // Count active orders for this employee
                const activeOrderCount = await Order.count({
                    where: {
                        assigned_employee_id: emp.employee_id,
                        status: { [Op.notIn]: ['delivered', 'cancelled'] }
                    },
                    transaction
                });

                const performanceScore = parseFloat(emp.performance_score || 0.5);
                const reliabilityScore = parseFloat(emp.reliability_score || 0.5);

                // Lower score = better (fewer orders weighted 60%, lower perf inverted 30%, lower reliability inverted 10%)
                const score = (activeOrderCount * 0.6)
                    + ((1 - performanceScore) * 0.3 * 10)
                    + ((1 - reliabilityScore) * 0.1 * 10);

                return {
                    employee: emp,
                    activeOrderCount,
                    performanceScore,
                    reliabilityScore,
                    score
                };
            }));

            // Sort ascending (best first)
            scored.sort((a, b) => a.score - b.score);
            const best = scored[0];

            // Assign to order
            await order.update({
                assigned_employee_id: best.employee.employee_id
            }, { transaction });

            // Mark employee busy if they now have 3+ orders  
            const newCount = best.activeOrderCount + 1;
            if (newCount >= 3) {
                await best.employee.update({
                    availability_status: 'busy'
                }, { transaction });
            }

            logger.info(`[DriverAssignment] Assigned employee ${best.employee.first_name} ${best.employee.last_name} (ID: ${best.employee.employee_id}) to order #${orderId} | Score: ${best.score.toFixed(2)} | Active Orders: ${newCount}`);

            // Emit WebSocket
            try {
                const io = require('../websocket').getIO();
                io.emit('driver_assigned', {
                    order_id: orderId,
                    driver: this.formatDriver(best.employee),
                    activeOrders: newCount
                });
            } catch (e) { /* WebSocket optional */ }

            return {
                assigned: true,
                driver: this.formatDriver(best.employee),
                activeOrders: newCount,
                reason: `Best match from ${scored.length} candidates`
            };

        } catch (error) {
            logger.error('[DriverAssignment] Auto-assign failed:', error.message);
            return { assigned: false, reason: error.message };
        }
    }

    /**
     * Release driver from an order (on delivery/cancellation)
     * @param {number} orderId 
     * @param {Object} transaction
     */
    static async releaseDriver(orderId, transaction = null) {
        try {
            const order = await Order.findByPk(orderId, { transaction });
            if (!order || !order.assigned_employee_id) return;

            let employee = await Employee.findByPk(order.assigned_employee_id, { transaction });
            if (!employee) {
                employee = await Employee.findOne({ where: { employee_id: order.assigned_employee_id }, transaction });
            }
            if (!employee) return;

            // Check how many remaining active orders this employee has (excluding current)
            const remainingActive = await Order.count({
                where: {
                    assigned_employee_id: employee.employee_id,
                    order_id: { [Op.ne]: orderId },
                    status: { [Op.notIn]: ['delivered', 'cancelled'] }
                },
                transaction
            });

            // If no more active orders, set back to available
            if (remainingActive === 0) {
                await employee.update({
                    availability_status: 'available'
                }, { transaction });
            }

            logger.info(`[DriverAssignment] Released employee ${employee.first_name} ${employee.last_name} from order #${orderId} | Remaining active: ${remainingActive}`);

            // Emit WebSocket
            try {
                const io = require('../websocket').getIO();
                io.emit('driver_released', {
                    order_id: orderId,
                    employee_id: employee.employee_id,
                    newStatus: remainingActive === 0 ? 'available' : 'busy'
                });
            } catch (e) { /* WebSocket optional */ }

        } catch (error) {
            logger.error('[DriverAssignment] Release failed:', error.message);
        }
    }

    /**
     * Manual driver assignment override
     */
    static async manualAssign(orderId, employeeId, transaction = null) {
        const order = await Order.findByPk(orderId, { transaction });
        if (!order) throw new Error('Order not found');

        let employee = await Employee.findByPk(employeeId, { transaction });
        if (!employee) {
            employee = await Employee.findOne({ where: { employee_id: employeeId }, transaction });
        }
        if (!employee) throw new Error('Employee not found');

        const empCustomId = employee.employee_id;

        // Release previous driver if any
        if (order.assigned_employee_id && order.assigned_employee_id !== empCustomId) {
            await this.releaseDriver(orderId, transaction);
        }

        await order.update({ assigned_employee_id: empCustomId }, { transaction });

        const activeCount = await Order.count({
            where: {
                assigned_employee_id: empCustomId,
                status: { [Op.notIn]: ['delivered', 'cancelled'] }
            },
            transaction
        });

        if (activeCount >= 3) {
            await employee.update({ availability_status: 'busy' }, { transaction });
        }

        return { assigned: true, driver: this.formatDriver(employee) };
    }

    static formatDriver(employee) {
        return {
            employee_id: employee.employee_id,
            name: `${employee.first_name} ${employee.last_name}`,
            email: employee.email,
            phone: employee.phone,
            department: employee.department,
            position: employee.position,
            performance_score: employee.performance_score,
            availability_status: employee.availability_status
        };
    }
}

module.exports = DriverAssignmentService;
