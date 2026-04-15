import { useState, useEffect, useRef } from 'react';

/**
 * Custom hook for polling data at regular intervals
 * @param {Function} fetchFunction - Function to fetch data
 * @param {number} interval - Polling interval in milliseconds (default: 30000 = 30s)
 * @param {Array} dependencies - Dependencies to trigger re-fetch
 */
export const usePolling = (fetchFunction, interval = 30000, dependencies = []) => {
    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const intervalRef = useRef(null);

    const fetchData = async () => {
        try {
            setLoading(true);
            const result = await fetchFunction();
            setData(result.data);
            setError(null);
        } catch (err) {
            console.error('Polling error:', err);
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        // Initial fetch
        fetchData();

        // Set up polling
        intervalRef.current = setInterval(fetchData, interval);

        // Cleanup
        return () => {
            if (intervalRef.current) {
                clearInterval(intervalRef.current);
            }
        };
    }, dependencies);

    const refetch = () => {
        fetchData();
    };

    return { data, loading, error, refetch };
};

export default usePolling;
