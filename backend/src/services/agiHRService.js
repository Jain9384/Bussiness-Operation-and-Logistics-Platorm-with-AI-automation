const logger = require('../utils/logger');
const { sequelize } = require('../config/database');
const { Op } = require('sequelize');

/**
 * AGI HR Service - Workforce intelligence & predictive analytics
 */
class AGIHRService {

    /**
     * ATTENDANCE ANALYSIS
     */
    async analyzeAttendance(employeeUuid, checkInTime) {
        const scheduledStart = '09:00:00';
        const checkInStr = new Date(checkInTime).toTimeString().slice(0, 8);

        const scheduledMinutes = this._timeToMinutes(scheduledStart);
        const actualMinutes = this._timeToMinutes(checkInStr);
        const diff = actualMinutes - scheduledMinutes;

        let punctualityScore;
        let status = 'Present';
        if (diff <= 0) {
            punctualityScore = 1.0;
        } else if (diff <= 15) {
            punctualityScore = 0.8;
        } else if (diff <= 30) {
            punctualityScore = 0.6;
            status = 'Late';
        } else {
            punctualityScore = 0.4;
            status = 'Late';
        }

        // Update reliability score asynchronously
        setImmediate(() => this.updateReliabilityScore(employeeUuid).catch(e => {}));

        return { punctualityScore, status };
    }

    async updateReliabilityScore(employeeUuid) {
        try {
            const { EmployeeAttendance, EmployeePerformance } = require('../config/database').models;
            const attendances = await EmployeeAttendance.findAll({
                where: {
                    employee_id: employeeUuid,
                    created_at: { [Op.gte]: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000) }
                }
            });

            if (attendances.length === 0) return;

            const totalScore = attendances.reduce((sum, att) => {
                const s = att.status === 'Present' ? 1.0 : (att.status === 'Late' ? 0.8 : 0.0);
                return sum + s;
            }, 0);

            const avgScore = totalScore / attendances.length;

            await EmployeePerformance.upsert({
                employee_id: employeeUuid,
                performance_score: avgScore
            });

            logger.info(`AGI: Updated reliability/performance for employee ${employeeUuid}`);
        } catch (err) {
            logger.error('AGI: Failed to update reliability score:', err);
        }
    }

    /**
     * DASHBOARD KPIs
     */
    async getDashboardStats() {
        try {
            const { Employee, EmployeePerformance } = require('../config/database').models;
            const [total, active, depts] = await Promise.all([
                Employee.count(),
                Employee.count({ where: { status: 'Active' } }),
                Employee.count({ col: 'department', distinct: true })
            ]);

            const avgPerf = await EmployeePerformance.aggregate('performance_score', 'AVG') || 0;

            return {
                total_employees: total,
                active_now: active,
                departments: depts,
                avg_performance_score: parseFloat(avgPerf).toFixed(2),
                high_risk_employees: 0, 
                promotion_candidates: 0
            };
        } catch (error) {
            logger.error('AGI: Error fetching dashboard stats:', error);
            throw error;
        }
    }

    /**
     * HELPERS
     */
    _timeToMinutes(timeStr) {
        const [h, m] = timeStr.split(':').map(Number);
        return h * 60 + m;
    }
}

module.exports = new AGIHRService();
