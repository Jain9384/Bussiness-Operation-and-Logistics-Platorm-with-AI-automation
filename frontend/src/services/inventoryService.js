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

// Inventory API
export const inventoryAPI = {
    // Get all inventory items (Unified Ledger)
    getAllInventory: (search = '', page = 1, limit = 100) => {
        return api.get('/inventory/ledger', { params: { search, page, limit } });
    },

    // Get low stock items
    getLowStockItems: () => {
        return api.get('/inventory/low-stock');
    },

    // Get inventory summary
    getInventorySummary: () => {
        return api.get('/inventory/summary');
    },

    // Create new inventory item (Single Save to Asset Ledger)
    createInventoryItem: (data) => {
        return api.post('/inventory/ledger', data);
    },

    // Bulk save assets (Migration / Integration)
    bulkSaveAssets: (items) => {
        return api.post('/inventory/ledger/bulk', { items });
    },

    // Update inventory item
    updateInventoryItem: (id, data) => {
        return api.put(`/inventory/ledger/${id}`, data);
    },

    // Delete inventory item
    deleteInventoryItem: (id) => {
        return api.delete(`/inventory/${id}`);
    },

    // Semantic vector search
    searchAssets: (query) => {
        return api.get('/inventory/search', { params: { q: query } });
    },

    // Register generic asset (Asset Ledger)
    registerAsset: (data) => {
        return api.post('/inventory/ledger', data);
    },

    // Restock item using AGI
    restockItem: (id, data) => {
        return api.post(`/inventory/${id}/restock`, data);
    },

    // Process low stock alert with AGI
    processLowStockAlert: (alertId) => {
        return api.post(`/inventory/alerts/${alertId}/process`);
    }
};

export default inventoryAPI;
