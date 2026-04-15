const logger = require('../utils/logger');
const { Op } = require('sequelize');
const { models, sequelize } = require('../config/database');
const { Employee, EmployeeAttendance, EmployeePerformance } = models;
const agiHRService = require('../services/agiHRService');

/**
 * Enterprise Employee Controller - Refactored for Sequelize & UUID
 */
const employeeController = {

    /**
     * Helper to sanitize numeric inputs from frontend
     * Converts empty strings to null or valid number
     */
    _sanitizeNum(val) {
        if (val === undefined || val === null || val === '') return null;
        const n = parseFloat(val);
        return isNaN(n) ? null : n;
    },

    /**
     * Helper to sanitize integer inputs from frontend
     */
    _sanitizeInt(val) {
        if (val === undefined || val === null || val === '') return null;
        const n = parseInt(val, 10);
        return isNaN(n) ? null : n;
    },

    // GET - All employees with case-insensitive status filter
    async getAllEmployees(req, res) {
        try {
            const { status } = req.query;
            const where = {};
            if (status) {
                where.status = { [Op.iLike]: status };
            }

            const employees = await Employee.findAll({
                where,
                order: [['first_name', 'ASC']]
            });
            res.json({ success: true, data: employees });
        } catch (error) {
            logger.error('Fetch employees error:', error);
            res.status(500).json({ success: false, message: error.message });
        }
    },

    // GET - Employee Details
    async getEmployeeById(req, res) {
        try {
            const employee = await Employee.findByPk(req.params.id, {
                include: [
                    { model: EmployeeAttendance, as: 'attendance', limit: 30, order: [['created_at', 'DESC']] },
                    { model: EmployeePerformance, as: 'performance' }
                ]
            });

            if (!employee) return res.status(404).json({ success: false, message: 'Employee not found' });
            res.json({ success: true, data: employee });
        } catch (error) {
            res.status(500).json({ success: false, message: error.message });
        }
    },

    // CREATE - New Employee
    async createEmployee(req, res) {
        try {
            console.log("CREATE BODY:", req.body);
            const { 
                name, first_name, last_name, role, position, job_title, 
                department, status, hire_date, joining_date,
                email, phone, emergency_contact_name, emergency_contact_phone,
                employment_type, work_location, shift_preference, salary,
                hourly_rate, max_weekly_hours
            } = req.body;
            
            // Intelligent name resolution
            const resolvedName = name || (first_name ? `${first_name} ${last_name || ''}`.trim() : null);

            if (!resolvedName) {
                return res.status(400).json({ success: false, message: 'Name is required' });
            }

            const employee = await Employee.create({
                first_name: first_name || resolvedName.split(' ')[0],
                last_name: last_name || resolvedName.split(' ').slice(1).join(' ') || 'N/A',
                position: role || position || job_title,
                department,
                employee_code: req.body.employee_code || `EMP-${Date.now().toString().slice(-4)}`,
                hire_date: joining_date || hire_date || new Date(),
                status: (status || 'active').toLowerCase(),
                salary: (salary !== undefined && salary !== '') ? parseFloat(salary) : null,
                email: email || `emp${Date.now()}@logistics.com`,
                phone,
                emergency_contact_name,
                emergency_contact_phone
            });
            res.status(201).json({ success: true, data: employee });
        } catch (error) {
            logger.error('Create employee error:', error);
            res.status(500).json({ success: false, message: error.message });
        }
    },

    // Attendance - Clock In
    async clockIn(req, res) {
        try {
            const { id } = req.params;
            const now = new Date();

            const analysis = await agiHRService.analyzeAttendance(id, now);
            
            const attendance = await EmployeeAttendance.create({
                employee_id: id,
                date: now,
                status: analysis.status
            });

            res.json({ 
                success: true, 
                data: attendance,
                ai_analysis: analysis
            });
        } catch (error) {
            res.status(500).json({ success: false, message: error.message });
        }
    },

    async getStats(req, res) {
        try {
            const stats = await sequelize.query(`
                SELECT 
                    COUNT(*) AS total_employees,
                    COUNT(*) FILTER (WHERE status ILIKE 'active') AS active_employees,
                    COUNT(DISTINCT department) AS departments
                FROM employees
            `, { type: sequelize.QueryTypes.SELECT });

            const data = stats[0];
            // map active_employees to active_now expected by frontend
            data.active_now = parseInt(data.active_employees) || 0;
            data.total_employees = parseInt(data.total_employees) || 0;

            res.json({ success: true, data });
        } catch (error) {
            logger.error('Stats error:', error);
            res.status(500).json({ success: false, message: error.message });
        }
    },

    // --- Stubs for Route Compatibility ---
    async searchEmployees(req, res) {
        try {
            const query = req.query.search || req.query.query || '';
            const statusFilter = req.query.status || '';
            const normalizedStatus = statusFilter ? statusFilter.toLowerCase() : null;

            const where = {};
            if (normalizedStatus) {
                where.status = normalizedStatus;
            }
            if (query) {
                where[Op.or] = [
                    { first_name: { [Op.iLike]: `%${query}%` } },
                    { last_name: { [Op.iLike]: `%${query}%` } },
                    { employee_code: { [Op.iLike]: `%${query}%` } }
                ];
            }

            const employees = await Employee.findAll({
                where,
                order: [['first_name', 'ASC'], ['last_name', 'ASC']]
            });

            // Format for frontend
            const formatted = employees.map(e => {
                const data = e.toJSON();
                return {
                    ...data,
                    id: data.employee_id, // Alias for older frontend components
                    employee_id: data.employee_id // Ensure native ID matches
                };
            });

            res.json({ success: true, data: formatted });
        } catch (err) {
            logger.error('Search failed:', err);
            res.status(500).json({ success: false, message: "Search failed" });
        }
    },
    async getOperationalInsights(req, res) { res.json({ success: true, data: {} }); },
    async getAvailableDrivers(req, res) {
        try {
            const { search, available_only } = req.query;
            const where = {};

            // Only filter by active status when explicitly requested
            // Default behaviour: return ALL employees so the allocation modal is never empty
            if (available_only === 'true') {
                where.status = { [Op.iLike]: 'active' };
            }

            if (search) {
                where[Op.or] = [
                    { first_name: { [Op.iLike]: `%${search}%` } },
                    { last_name: { [Op.iLike]: `%${search}%` } },
                    { employee_code: { [Op.iLike]: `%${search}%` } },
                    { phone: { [Op.iLike]: `%${search}%` } }
                ];
            }

            const drivers = await Employee.findAll({
                where,
                include: [
                    { model: EmployeePerformance, as: 'performance', limit: 1, order: [['created_at', 'DESC']] }
                ],
                order: [['first_name', 'ASC']]
            });

            const formattedDrivers = drivers.map(d => ({
                employee_id: d.employee_id,
                employee_code: d.employee_code,
                first_name: d.first_name || 'Unknown',
                last_name: d.last_name || '',
                availability_status: (d.status && d.status.toLowerCase() === 'active') ? 'available' : 'busy',
                performance_score: d.performance?.[0]?.score || 4.5,
                active_orders: 0,
                phone: d.phone || 'N/A'
            }));

            res.json({ success: true, data: formattedDrivers });
        } catch (error) {
            logger.error('Fetch available drivers error:', error);
            res.status(500).json({ success: false, message: error.message });
        }
    },
    async requestLeave(req, res) { res.json({ success: true, message: "Leave requested" }); },
    async getEmployeeReport(req, res) { res.json({ success: true, data: {} }); },
    async updateEmployee(req, res) {
        try {
            console.log("UPDATE BODY:", req.body);
            console.log("EMPLOYEE ID PARAM:", req.params.id);
            
            const { id } = req.params;
            console.log("DEBUG: Looking up employee with ID:", id);
            
            // Smarter lookup: try UUID PK first, then fall back to employee_id
            let employee = null;
            const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
            if (uuidRegex.test(id)) {
                console.log("DEBUG: ID matches UUID regex");
                employee = await Employee.findByPk(id);
            }
            
            if (!employee) {
                console.log("DEBUG: Falling back to findOne by employee_id");
                employee = await Employee.findOne({ where: { employee_id: id } });
            }

            if (!employee) {
                console.log("DEBUG: Employee NOT FOUND");
                return res.status(404).json({ success: false, message: `Personnel Node ${id} not found` });
            }

            console.log("DEBUG: Employee FOUND, starting update...");

            const { 
                name, first_name, last_name, role, position, job_title, 
                department, status, joining_date, hire_date,
                email, phone, emergency_contact_name, emergency_contact_phone,
                employment_type, work_location, shift_preference, salary,
                hourly_rate, max_weekly_hours
            } = req.body;
            
            const resolvedName = name || (first_name ? `${first_name} ${last_name || ''}`.trim() : employee.name);

            // Sanitize dates for Postgres (DD-MM-YYYY -> YYYY-MM-DD fallback)
            const resolveDate = (dateVal) => {
                if (!dateVal) return null;
                const d = new Date(dateVal);
                if (!isNaN(d.getTime())) return d.toISOString().split('T')[0];
                
                // Fallback for custom formats like DD-MM-YYYY
                if (typeof dateVal === 'string' && dateVal.includes('-')) {
                    const parts = dateVal.split('-');
                    if (parts.length === 3 && parts[2].length === 4) {
                        return `${parts[2]}-${parts[1]}-${parts[0]}`;
                    }
                }
                return dateVal;
            };

            // Normalize status: capitalize first letter to match DB convention (Active, Inactive, etc.)
            const normalizeStatus = (s) => {
                if (!s) return null;
                // Handle snake_case like 'on_leave' -> 'On Leave'
                const map = {
                    'active': 'Active', 'inactive': 'Inactive',
                    'on_leave': 'On Leave', 'terminated': 'Terminated',
                    'Active': 'Active', 'Inactive': 'Inactive',
                    'On Leave': 'On Leave', 'Terminated': 'Terminated'
                };
                return map[s] || s;
            };

            // Sanitize salary: only update if explicitly provided with a real value
            const sanitizeSalary = (val, existing) => {
                if (val === undefined) return existing; // not sent → keep current
                if (val === null || val === '') return null; // explicitly cleared → null
                const n = parseFloat(val);
                return isNaN(n) ? existing : n;
            };

            const updatePayload = {
                first_name: first_name !== undefined ? first_name : employee.first_name,
                last_name: last_name !== undefined ? last_name : employee.last_name,
                position: role || position || job_title || employee.position,
                department: department !== undefined ? department : employee.department,
                status: (normalizeStatus(status) || employee.status).toLowerCase(),
                hire_date: resolveDate(joining_date || hire_date) || employee.hire_date,
                email: (email !== undefined) ? (email || null) : employee.email,
                phone: phone !== undefined ? phone : employee.phone,
                emergency_contact_name: emergency_contact_name !== undefined ? emergency_contact_name : employee.emergency_contact_name,
                emergency_contact_phone: emergency_contact_phone !== undefined ? emergency_contact_phone : employee.emergency_contact_phone,
                salary: sanitizeSalary(salary, employee.salary),
            };
            
            console.log("DEBUG: Update payload:", JSON.stringify(updatePayload));
            await employee.update(updatePayload);
            console.log(`DEBUG: Employee ${employee.employee_id} updated successfully. New status: ${updatePayload.status}`);

            const updatedEmployee = await Employee.findByPk(employee.employee_id);
            console.log("DEBUG: DB confirmed updated record:", JSON.stringify({ id: updatedEmployee.employee_id, status: updatedEmployee.status }));
            res.json({ success: true, data: updatedEmployee, message: 'Employee updated successfully' });
        } catch (error) {
            logger.error('Update employee error:', error);
            res.status(500).json({ success: false, message: error.message });
        }
    },
    async updateEmployeeStatus(req, res) { res.json({ success: true, message: "Status updated" }); },
    async updateAvailability(req, res) { res.json({ success: true, message: "Availability updated" }); },
    async getAssignmentHistory(req, res) { res.json({ success: true, data: [] }); },
    async getEmployeeInsights(req, res) { res.json({ success: true, data: {} }); },
    async clockOut(req, res) { res.json({ success: true, message: "Clocked out" }); },
    async getAttendanceHistory(req, res) { res.json({ success: true, data: [] }); },
    async getLeaveRequests(req, res) { res.json({ success: true, data: [] }); },
    async terminateEmployee(req, res) { res.json({ success: true, message: "Employee terminated" }); }
};

module.exports = employeeController;
