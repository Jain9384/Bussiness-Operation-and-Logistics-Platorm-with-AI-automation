const express = require('express');
const router = express.Router();
const employeeController = require('../controllers/employeeController');
const { authenticate } = require('../middleware/auth');

// =====================================================
// AGI-POWERED ROUTES (must come before :id routes)
// =====================================================

// @route   GET /api/employees/stats
// @desc    Get dashboard KPI stats with AI metrics
// @access  Private
router.get('/stats', employeeController.getStats);
router.get('/search', employeeController.searchEmployees);
router.get('/insights', employeeController.getOperationalInsights);
router.get('/available', employeeController.getAvailableDrivers);
router.post('/leave', employeeController.requestLeave);

// =====================================================
// STANDARD CRUD ROUTES
// =====================================================

// @route   POST /api/employees
// @desc    Create a new employee with AGI profiling
// @access  Private
router.post('/', employeeController.createEmployee);
router.get('/', employeeController.getAllEmployees);
router.get('/report', employeeController.getEmployeeReport);
router.get('/:id', employeeController.getEmployeeById);
router.put('/:id', employeeController.updateEmployee);
router.put('/:id/status', employeeController.updateEmployeeStatus);
router.patch('/:id/availability', employeeController.updateAvailability);
router.get('/:id/assignments', employeeController.getAssignmentHistory);
router.get('/:id/insights', employeeController.getEmployeeInsights);
router.post('/:id/clock-in', employeeController.clockIn);
router.post('/:id/clock-out', employeeController.clockOut);
router.get('/:id/attendance', employeeController.getAttendanceHistory);
router.get('/:id/leaves', employeeController.getLeaveRequests);
router.delete('/:id', employeeController.terminateEmployee);

module.exports = router;
