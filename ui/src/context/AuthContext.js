import React, { createContext, useState, useEffect, useContext } from 'react';
import { authService } from '../services/api';
import { STORAGE_KEYS } from '../constants';

// Create the authentication context
const AuthContext = createContext(null);

// Authentication provider component
export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Initialize user from local storage on component mount
  useEffect(() => {
    const storedToken = localStorage.getItem(STORAGE_KEYS.AUTH_TOKEN);
    const storedUser = localStorage.getItem(STORAGE_KEYS.USER_INFO);
    
    if (storedToken && storedUser) {
      setToken(storedToken);
      setUser(JSON.parse(storedUser));
      validateSession(storedToken);
    } else {
      setLoading(false);
    }
  }, []);

  // Validate user session
  const validateSession = async (currentToken) => {
    try {
      setLoading(true);
      const response = await authService.validate();
      
      if (response.data.success) {
        // If there's a new token, update it
        if (response.data.newToken) {
          localStorage.setItem(STORAGE_KEYS.AUTH_TOKEN, response.data.newToken);
          setToken(response.data.newToken);
        }
      } else {
        // If validation fails, log user out
        logout();
      }
    } catch (err) {
      console.error('Session validation failed:', err);
      setError('Session validation failed. Please login again.');
      logout();
    } finally {
      setLoading(false);
    }
  };

  // Login with API key
  const loginWithApiKey = async (userName, apiKey) => {
    setLoading(true);
    setError(null);
    
    try {
      const response = await authService.loginWithApiKey(userName, apiKey);
      
      if (response.data.success && response.data.token) {
        const userInfo = {
          userName
        };
        
        // Store user data and token
        localStorage.setItem(STORAGE_KEYS.AUTH_TOKEN, response.data.token);
        localStorage.setItem(STORAGE_KEYS.USER_INFO, JSON.stringify(userInfo));
        
        setToken(response.data.token);
        setUser(userInfo);
        return true;
      } else {
        setError(response.data.errorMessage || 'Login failed. Please check your credentials.');
        return false;
      }
    } catch (err) {
      console.error('Login error:', err);
      setError(err.response?.data?.errorMessage || 'Login failed. Please try again.');
      return false;
    } finally {
      setLoading(false);
    }
  };

  // Logout function
  const logout = async () => {
    try {
      // Only call the logout endpoint if we have a token
      if (token) {
        await authService.logout();
      }
    } catch (err) {
      console.error('Logout error:', err);
    } finally {
      // Clear local storage and state
      localStorage.removeItem(STORAGE_KEYS.AUTH_TOKEN);
      localStorage.removeItem(STORAGE_KEYS.USER_INFO);
      setUser(null);
      setToken(null);
    }
  };

  // Auth context value
  const value = {
    user,
    token,
    loading,
    error,
    loginWithApiKey,
    logout,
    isAuthenticated: !!user
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};

// Custom hook to use the auth context
export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export default AuthContext;
