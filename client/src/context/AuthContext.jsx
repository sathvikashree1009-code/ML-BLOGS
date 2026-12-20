import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import api, { getToken, clearTokens } from '../api';

const AuthContext = createContext(null);

const persistToken = (token, remember = true) => {
  clearTokens();
  (remember ? localStorage : sessionStorage).setItem('token', token);
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = getToken();
    if (!token) {
      setLoading(false);
      return;
    }
    api
      .get('/auth/me')
      .then((r) => setUser(r.data.user))
      .catch(() => clearTokens())
      .finally(() => setLoading(false));
  }, []);

  // Step 1 of signup: creates an unverified account and sends an OTP email.
  // No token is issued until the email is verified.
  const register = async (payload) => {
    const { data } = await api.post('/auth/register', payload);
    return data;
  };

  // Step 2: verify the 6-digit OTP — only now does the user get a session.
  const verifyOtp = async (email, otp) => {
    const { data } = await api.post('/auth/verify-otp', { email, otp });
    if (data.token && data.user) {
      persistToken(data.token, true);
      setUser(data.user);
    }
    return data;
  };

  const resendOtp = async (email) => {
    const { data } = await api.post('/auth/resend-otp', { email });
    return data;
  };

  const login = async (identifier, password, remember = true) => {
    const { data } = await api.post('/auth/login', { email: identifier, password });
    persistToken(data.token, remember);
    setUser(data.user);
    return data.user;
  };

  const updateUser = useCallback((patch) => {
    setUser((prev) => (prev ? { ...prev, ...patch } : prev));
  }, []);

  const logout = () => {
    clearTokens();
    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{ user, loading, register, verifyOtp, resendOtp, login, logout, updateUser }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
