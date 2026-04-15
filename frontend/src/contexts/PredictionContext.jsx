import React, { createContext, useContext, useState, useCallback } from 'react';
import axios from 'axios';

const PredictionContext = createContext();

export const usePredictions = () => {
    const context = useContext(PredictionContext);
    if (!context) {
        throw new Error('usePredictions must be used within PredictionProvider');
    }
    return context;
};

export const PredictionProvider = ({ children }) => {
    const [salesForecast, setSalesForecast] = useState([]);
    const [highDemandProducts, setHighDemandProducts] = useState([]);
    const [reorderRecommendations, setReorderRecommendations] = useState([]);
    const [accuracyMetrics, setAccuracyMetrics] = useState(null);
    const [insights, setInsights] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    const API_BASE = 'http://localhost:5002/api/predictions';

    /**
     * Fetch sales forecast
     */
    const fetchSalesForecast = useCallback(async (days = 7) => {
        setLoading(true);
        setError(null);
        try {
            const token = localStorage.getItem('token');
            const response = await axios.get(`${API_BASE}/sales-forecast?days=${days}`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setSalesForecast(response.data.data);
            return response.data;
        } catch (err) {
            setError(err.response?.data?.error || 'Failed to fetch sales forecast');
            throw err;
        } finally {
            setLoading(false);
        }
    }, []);

    /**
     * Fetch product demand prediction
     */
    const fetchProductDemand = useCallback(async (productId, days = 7) => {
        setLoading(true);
        setError(null);
        try {
            const token = localStorage.getItem('token');
            const response = await axios.get(`${API_BASE}/product-demand/${productId}?days=${days}`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            return response.data.data;
        } catch (err) {
            setError(err.response?.data?.error || 'Failed to fetch product demand');
            throw err;
        } finally {
            setLoading(false);
        }
    }, []);

    /**
     * Fetch high-demand products
     */
    const fetchHighDemandProducts = useCallback(async (threshold = 0.7) => {
        setLoading(true);
        setError(null);
        try {
            const token = localStorage.getItem('token');
            const response = await axios.get(`${API_BASE}/high-demand?threshold=${threshold}`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setHighDemandProducts(response.data.data);
            return response.data;
        } catch (err) {
            setError(err.response?.data?.error || 'Failed to fetch high-demand products');
            throw err;
        } finally {
            setLoading(false);
        }
    }, []);

    /**
     * Fetch reorder recommendations
     */
    const fetchReorderRecommendations = useCallback(async () => {
        setLoading(true);
        setError(null);
        try {
            const token = localStorage.getItem('token');
            const response = await axios.get(`${API_BASE}/reorder-recommendations`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setReorderRecommendations(response.data.data);
            return response.data;
        } catch (err) {
            setError(err.response?.data?.error || 'Failed to fetch reorder recommendations');
            throw err;
        } finally {
            setLoading(false);
        }
    }, []);

    /**
     * Fetch accuracy metrics
     */
    const fetchAccuracyMetrics = useCallback(async () => {
        setLoading(true);
        setError(null);
        try {
            const token = localStorage.getItem('token');
            const response = await axios.get(`${API_BASE}/accuracy`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setAccuracyMetrics(response.data.data);
            return response.data.data;
        } catch (err) {
            setError(err.response?.data?.error || 'Failed to fetch accuracy metrics');
            throw err;
        } finally {
            setLoading(false);
        }
    }, []);

    /**
     * Fetch AI insights
     */
    const fetchInsights = useCallback(async () => {
        setLoading(true);
        setError(null);
        try {
            const token = localStorage.getItem('token');
            const response = await axios.get(`${API_BASE}/insights`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setInsights(response.data.data);
            return response.data.data;
        } catch (err) {
            setError(err.response?.data?.error || 'Failed to fetch insights');
            throw err;
        } finally {
            setLoading(false);
        }
    }, []);

    /**
     * Trigger model retraining
     */
    const retrainModels = useCallback(async () => {
        setLoading(true);
        setError(null);
        try {
            const token = localStorage.getItem('token');
            const response = await axios.post(`${API_BASE}/train`, {}, {
                headers: { Authorization: `Bearer ${token}` }
            });
            return response.data;
        } catch (err) {
            setError(err.response?.data?.error || 'Failed to retrain models');
            throw err;
        } finally {
            setLoading(false);
        }
    }, []);

    const value = {
        // State
        salesForecast,
        highDemandProducts,
        reorderRecommendations,
        accuracyMetrics,
        insights,
        loading,
        error,

        // Actions
        fetchSalesForecast,
        fetchProductDemand,
        fetchHighDemandProducts,
        fetchReorderRecommendations,
        fetchAccuracyMetrics,
        fetchInsights,
        retrainModels
    };

    return (
        <PredictionContext.Provider value={value}>
            {children}
        </PredictionContext.Provider>
    );
};
