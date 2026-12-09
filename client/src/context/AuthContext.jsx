// context/AuthContext.jsx
// Manages user authentication state across the app (Email/Password + Mobile OTP)

import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import api from '../services/api';
import toast from 'react-hot-toast';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const persistSession = useCallback((token, userData) => {
    if (token) {
      localStorage.setItem('artloom_token', token);
      api.defaults.headers.common['Authorization'] = `Bearer ${token}`;
    }
    setUser(userData);
  }, []);

  const refreshUser = useCallback(async () => {
    const token = localStorage.getItem('artloom_token');
    if (!token) return null;
    const res = await api.get('/auth/me');
    persistSession(res.data.token || token, res.data.user);
    return res.data.user;
  }, [persistSession]);

  // On app load, check if a token exists and fetch user info
  useEffect(() => {
    const token = localStorage.getItem('artloom_token');
    if (token) {
      api.defaults.headers.common['Authorization'] = `Bearer ${token}`;
      api
        .get('/auth/me')
        .then((res) => persistSession(res.data.token || token, res.data.user))
        .catch(() => {
          localStorage.removeItem('artloom_token');
          delete api.defaults.headers.common['Authorization'];
        })
        .finally(() => setLoading(false));
    } else {
      setLoading(false);
    }
  }, [persistSession]);

  // Email + Password Login
  const login = async (email, password) => {
    const res = await api.post('/auth/login', { email, password });
    persistSession(res.data.token, res.data.user);
    return res.data.user;
  };

  // Step A: Mobile OTP Login / Signup
  const sendMobileOtp = async (phone) => {
    const res = await api.post('/auth/send-otp', { phone });
    return res.data;
  };

  const verifyMobileOtp = async (payload) => {
    const res = await api.post('/auth/verify-otp', payload);
    persistSession(res.data.token, res.data.user);
    return { user: res.data.user, message: res.data.message, isNewUser: res.data.isNewUser };
  };

  // Register new user via Email + Password
  const register = async (formData) => {
    const res = await api.post('/auth/register', formData);
    persistSession(res.data.token, res.data.user);
    return { user: res.data.user, message: res.data.message };
  };

  // Logout
  const logout = () => {
    localStorage.removeItem('artloom_token');
    delete api.defaults.headers.common['Authorization'];
    setUser(null);
    toast.success('Logged out successfully.');
  };

  const updateUser = (updatedUser) => setUser(updatedUser);

  const isArtisan = ['artisan_unverified', 'artisan_verified'].includes(user?.role);
  const isVerifiedArtisan = user?.role === 'artisan_verified';

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        isArtisan,
        isVerifiedArtisan,
        login,
        sendMobileOtp,
        verifyMobileOtp,
        register,
        logout,
        updateUser,
        refreshUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
};
