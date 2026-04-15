import React, { createContext, useContext, useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from './AuthContext';

const CartContext = createContext();

export const useCart = () => useContext(CartContext);

const API_URL = 'http://localhost:5002/api';

export const CartProvider = ({ children }) => {
    const { currentUser } = useAuth();
    const [cart, setCart] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const [isOpen, setIsOpen] = useState(false);

    // Fetch Cart
    const fetchCart = async () => {
        const token = localStorage.getItem('token');
        if (!currentUser || !token) return;
        try {
            setLoading(true);
            const response = await axios.get(`${API_URL}/cart`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setCart(response.data.data);
            setError(null);
        } catch (err) {
            console.error('Error fetching cart:', err);
            // setError('Failed to load cart'); // Silent fail preferred often
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchCart();
    }, [currentUser]);

    // Add to Cart
    const addToCart = async (inventoryId, quantity) => {
        console.log('🛒 Adding to cart:', inventoryId, quantity);
        try {
            setLoading(true);
            const token = localStorage.getItem('token');
            console.log('Token exists:', !!token);
            const response = await axios.post(`${API_URL}/cart`,
                { inventory_id: inventoryId, quantity },
                { headers: { Authorization: `Bearer ${token}` } }
            );
            console.log('✅ Cart success:', response.data);
            setCart(response.data.data);
            setIsOpen(true); // Open drawer on add
            alert('✅ Item added to cart!');
            return { success: true };
        } catch (err) {
            console.error('❌ Cart error:', err.response?.data || err.message);
            const msg = err.response?.data?.error || err.response?.data?.message || 'Failed to add to cart';
            alert('❌ Error: ' + msg);
            setError(msg);
            return { success: false, error: msg };
        } finally {
            setLoading(false);
        }
    };

    // Update Quantity
    const updateQuantity = async (itemId, quantity) => {
        try {
            const token = localStorage.getItem('token');
            const response = await axios.put(`${API_URL}/cart/${itemId}`,
                { quantity },
                { headers: { Authorization: `Bearer ${token}` } }
            );
            // Optimistic update or refetch
            fetchCart();
            return { success: true };
        } catch (err) {
            const msg = err.response?.data?.error || 'Failed to update cart';
            alert(msg); // simple alert for now
            return { success: false, error: msg };
        }
    };

    // Remove Item
    const removeFromCart = async (itemId) => {
        try {
            const token = localStorage.getItem('token');
            await axios.delete(`${API_URL}/cart/${itemId}`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            fetchCart();
        } catch (err) {
            console.error('Error removing item:', err);
        }
    };

    // Checkout
    const checkout = async (details) => {
        try {
            setLoading(true);
            const token = localStorage.getItem('token');
            const response = await axios.post(`${API_URL}/cart/checkout`,
                details,
                { headers: { Authorization: `Bearer ${token}` } }
            );
            setCart(null); // Clear cart locally
            return { success: true, orders: response.data.orders };
        } catch (err) {
            const msg = err.response?.data?.error || 'Checkout failed';
            setError(msg);
            return { success: false, error: msg };
        } finally {
            setLoading(false);
        }
    };

    const toggleCart = () => setIsOpen(!isOpen);

    return (
        <CartContext.Provider value={{
            cart,
            loading,
            error,
            isOpen,
            setIsOpen,
            toggleCart,
            addToCart,
            updateQuantity,
            removeFromCart,
            checkout,
            refreshCart: fetchCart
        }}>
            {children}
        </CartContext.Provider>
    );
};
