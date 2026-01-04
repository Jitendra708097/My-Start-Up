import axios from 'axios';
import logger from '../utils/logger';

// Use import.meta.env for Vite apps instead of process.env
const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

// Create an Axios instance with default settings 
const axiosClient = axios.create({
  baseURL: API_URL,
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor - log API calls in development
axiosClient.interceptors.request.use(
  (config) => {
    logger.api(config.method.toUpperCase(), config.url, 'pending', config.data);
    
    // Add CSRF token if available
    const token = localStorage.getItem('csrfToken');
    if (token) {
      config.headers['X-CSRF-Token'] = token;
    }
    
    return config;
  },
  (error) => {
    logger.error('Request error', error);
    return Promise.reject(error);
  }
);

// Response interceptor - log responses and handle errors
axiosClient.interceptors.response.use(
  (response) => {
    logger.api(
      response.config.method.toUpperCase(),
      response.config.url,
      response.status,
      response.data
    );
    return response;
  },
  (error) => {
    const status = error.response?.status || 'unknown';
    logger.error(`API Error (${status})`, {
      url: error.config?.url,
      message: error.message,
      data: error.response?.data
    });

    // Handle specific error statuses
    if (status === 401) {
      // Unauthorized - clear auth and redirect to login
      localStorage.removeItem('token');
      // window.location.href = '/login';
    } else if (status === 429) {
      // Too many requests - rate limit hit
      console.warn('Rate limit exceeded. Please try again later.');
    } else if (status === 403) {
      // Forbidden - likely CSRF token issue
      console.warn('Access forbidden. Please refresh and try again.');
    }

    return Promise.reject(error);
  }
);

export default axiosClient;