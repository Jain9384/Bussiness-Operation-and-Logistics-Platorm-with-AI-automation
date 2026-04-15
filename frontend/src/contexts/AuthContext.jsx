import React, { createContext, useContext, useState, useEffect } from 'react';
import axios from 'axios';
import { auth } from '../services/firebase';
import firebase from 'firebase/compat/app';
import LoadingScreen from '../components/Common/LoadingScreen';

const AuthContext = createContext();

export function useAuth() {
    return useContext(AuthContext);
}

export function AuthProvider({ children }) {
    const [currentUser, setCurrentUser] = useState(null);
    const [loading, setLoading] = useState(true);

    // Initial check for existing token
    // Initial check for existing token and fetch fresh profile
    useEffect(() => {
        const initAuth = async () => {
            try {
                const token = localStorage.getItem('token');
                const storedUser = localStorage.getItem('user');

                if (token) {
                    try {
                        // Set default axios header
                        axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;

                        // Fetch fresh profile from backend to get latest role (with 3s timeout to prevent hanging)
                        try {
                            const response = await axios.get('/api/auth/profile', { timeout: 3000 });
                            if (response.data && response.data.data && response.data.data.user) {
                                const freshUser = response.data.data.user;
                                setCurrentUser(freshUser);
                                localStorage.setItem('user', JSON.stringify(freshUser));
                            } else if (storedUser) {
                                // Fallback to stored user if profile fetch structure mismatch
                                setCurrentUser(JSON.parse(storedUser));
                            }
                        } catch (profileError) {
                            console.error('Failed to fetch profile:', profileError);
                            // If token is invalid (401), clear everything
                            if (profileError.response && profileError.response.status === 401) {
                                localStorage.removeItem('token');
                                localStorage.removeItem('user');
                                delete axios.defaults.headers.common['Authorization'];
                                setCurrentUser(null);
                            } else if (storedUser) {
                                // Offline or other error, try to use stored user
                                setCurrentUser(JSON.parse(storedUser));
                            }
                        }
                    } catch (error) {
                        console.error('Auth initialization error:', error);
                        localStorage.removeItem('token');
                        localStorage.removeItem('user');
                    }
                }
            } catch (fatalError) {
                console.error("Fatal Auth Error:", fatalError);
                localStorage.removeItem('token');
                localStorage.removeItem('user');
            } finally {
                setLoading(false);
            }
        };

        const checkRedirectResult = async () => {
            try {
                const result = await auth.getRedirectResult();
                if (result.user) {
                    await handleGoogleResponse(result.user);
                }
            } catch (error) {
                console.error('Redirect login failed:', error);
            }
        };

        checkRedirectResult();
        initAuth();
    }, []);

    const handleGoogleResponse = async (firebaseUser) => {
        const idToken = await firebaseUser.getIdToken();

        // Send to backend
        const response = await axios.post('/api/auth/google', { token: idToken });
        const { token: jwtToken, user } = response.data.data;

        // Save to local storage
        localStorage.setItem('token', jwtToken);
        localStorage.setItem('user', JSON.stringify(user));

        // Set default headers
        axios.defaults.headers.common['Authorization'] = `Bearer ${jwtToken}`;

        setCurrentUser(user);
        return user;
    };

    const login = async (email, password) => {
        try {
            const response = await axios.post('/api/auth/login', { email, password });
            const { token, user } = response.data.data;

            // Save to local storage
            localStorage.setItem('token', token);
            localStorage.setItem('user', JSON.stringify(user));

            // Set default headers
            axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;

            setCurrentUser(user);
            return user;
        } catch (error) {
            console.error('Login failed:', error);
            throw error;
        }
    };

    const register = async (userData) => {
        try {
            const response = await axios.post('/api/auth/register', userData);
            const { token, user } = response.data.data;

            // Save to local storage
            localStorage.setItem('token', token);
            localStorage.setItem('user', JSON.stringify(user));

            // Set default headers
            axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;

            setCurrentUser(user);
            return user;
        } catch (error) {
            console.error('Registration failed:', error);
            throw error;
        }
    };

    const loginWithGoogle = async () => {
        const provider = new firebase.auth.GoogleAuthProvider();
        try {
            const result = await auth.signInWithPopup(provider);
            return await handleGoogleResponse(result.user);
        } catch (error) {
            console.error('Google Login Popup failed:', error);
            if (error.code === 'auth/popup-blocked' || error.code === 'auth/popup-closed-by-user') {
                console.log('Falling back to redirect method...');
                await auth.signInWithRedirect(provider);
                // Return promise that never resolves (page will reload)
                return new Promise(() => { });
            }
            throw error;
        }
    };

    const logout = () => {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        delete axios.defaults.headers.common['Authorization'];
        setCurrentUser(null);
    };

    const value = React.useMemo(() => ({
        currentUser,
        login,
        register,
        loginWithGoogle,
        logout
    }), [currentUser]); // login, register, loginWithGoogle, logout are stable reference functions but react hooks exhaustive deps rules apply

    if (loading) {
        return <LoadingScreen />;
    }

    return (
        <AuthContext.Provider value={value}>
            {children}
        </AuthContext.Provider>
    );
}
