import axios from 'axios';

const API = axios.create({
  baseURL: process.env.REACT_APP_API_URL || 'http://localhost:8080',
  timeout: 30000,
});

API.interceptors.response.use(
  (res) => res.data,
  (err) => {
    const msg = err.response?.data?.detail || err.message;
    console.error('API Error:', msg);
    return Promise.reject(new Error(msg));
  }
);

export const decisionsAPI = {
  trigger: (body) => API.post('/api/v1/decisions/trigger', body),
  history: (limit = 20) => API.get('/api/v1/decisions/history', { params: { limit } }),
  get: (id) => API.get(`/api/v1/decisions/${id}`),
  recordOutcome: (id, outcome) => API.post(`/api/v1/decisions/${id}/outcome`, outcome),
};

export const shipmentsAPI = {
  live: () => API.get('/api/v1/shipments/live'),
  reroute: (id) => API.post(`/api/v1/shipments/${id}/reroute`),
  create: (body) => API.post('/api/v1/shipments', body),
};

export const alertsAPI = {
  active: () => API.get('/api/v1/alerts/active'),
  riskForRegion: (region) => API.get(`/api/v1/alerts/risk/${region}`),
  acknowledge: (alertId, by) =>
    API.post('/api/v1/alerts/acknowledge', { alert_id: alertId, acknowledged_by: by }),
};

export const analyticsAPI = {
  kpi: (periodDays = 30) =>
    API.get('/api/v1/analytics/kpi-dashboard', { params: { period_days: periodDays } }),
  costReport: () => API.get('/api/v1/analytics/cost-report'),
};

export const inventoryAPI = {
  forecast: (sku, horizonDays = 30) =>
    API.get('/api/v1/inventory/forecast', { params: { sku, horizon_days: horizonDays } }),
  reorderAlerts: (warehouseId = 'wh-001') =>
    API.get('/api/v1/inventory/reorder-alerts', { params: { warehouse_id: warehouseId } }),
  supplierScore: (supplierId) =>
    API.get(`/api/v1/inventory/supplier/${supplierId}/score`),
};

export const simulationAPI = {
  run: (body) => API.post('/api/v1/simulation/run', body),
};

export const imagesAPI = {
  upload: (file, type = 'generic') => {
    const formData = new FormData();
    formData.append('image', file);
    formData.append('type', type);
    return API.post('/api/v1/images/upload', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
  },
};
