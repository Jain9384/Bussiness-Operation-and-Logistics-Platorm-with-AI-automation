import axios from 'axios';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5002/api';

// Create axios instance
const api = axios.create({
    baseURL: API_URL,
    headers: {
        'Content-Type': 'application/json'
    }
});

// Add auth token to requests
api.interceptors.request.use((config) => {
    const token = localStorage.getItem('token');
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
});

// Employee API
export const employeeAPI = {
    // Get all employees (basic)
    getAllEmployees: (status = '') => {
        return api.get('/employees', { params: { status } });
    },

    // Advanced search with filters and pagination
    searchEmployees: (params = {}) => {
        return api.get('/employees/search', { params });
    },

    // Get employee by ID
    getEmployeeById: (id) => {
        return api.get(`/employees/${id}`);
    },

    // Get assignment history
    getAssignmentHistory: (id) => {
        return api.get(`/employees/${id}/assignments`);
    },

    // Get operational insights
    getOperationalInsights: () => {
        return api.get('/employees/insights');
    },

    // Create new employee
    createEmployee: (data) => {
        return api.post('/employees', data);
    },

    // Update employee
    updateEmployee: (id, data) => {
        return api.put(`/employees/${id}`, data);
    },

    // Update employee status
    updateEmployeeStatus: (id, status) => {
        return api.put(`/employees/${id}/status`, { status });
    },

    // Terminate employee
    terminateEmployee: (id) => {
        return api.delete(`/employees/${id}`);
    },

    // =====================================================
    // AGI-POWERED ENDPOINTS
    // =====================================================

    // Get dashboard stats with AI metrics
    getStats: () => {
        return api.get('/employees/stats');
    },

    // Get AI-generated insights for an employee
    getInsights: (id) => {
        return api.get(`/employees/${id}/insights`);
    },

    // Clock in
    clockIn: (id, location = null) => {
        return api.post(`/employees/${id}/clock-in`, { location });
    },

    // Clock out
    clockOut: (id) => {
        return api.post(`/employees/${id}/clock-out`);
    },

    // Request leave with AI impact analysis
    requestLeave: (data) => {
        return api.post('/employees/leave', data);
    },

    // Update availability
    updateAvailability: (id, availability_status) => {
        return api.patch(`/employees/${id}/availability`, { availability_status });
    },

    // Get attendance history
    getAttendanceHistory: (id, days = 30) => {
        return api.get(`/employees/${id}/attendance`, { params: { days } });
    },

    // Get leave requests
    getLeaveRequests: (id) => {
        return api.get(`/employees/${id}/leaves`);
    },
    // Get available drivers for order assignment
    getAvailableDrivers: async (search = '', availableOnly = true) => {
        return api.get('/employees/available', { params: { search, available_only: availableOnly } });
    },
};

export default employeeAPI;
