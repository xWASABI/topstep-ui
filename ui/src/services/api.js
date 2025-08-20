import axios from 'axios';
import { API, STORAGE_KEYS } from '../constants';

// Create axios instance with default config
const apiClient = axios.create({
  baseURL: API.BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  }
});

// Add a request interceptor to include the auth token in requests
apiClient.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem(STORAGE_KEYS.AUTH_TOKEN);
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Add a response interceptor to handle token refresh and common errors
apiClient.interceptors.response.use(
  (response) => {
    return response;
  },
  async (error) => {
    const originalRequest = error.config;
    
    // If the error is due to an expired token and we haven't already tried to refresh it
    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;
      
      try {
        // Try to validate/refresh the token
        const response = await apiClient.post(API.ENDPOINTS.AUTH.VALIDATE);
        
        if (response.data.success && response.data.newToken) {
          // Store the new token
          localStorage.setItem(STORAGE_KEYS.AUTH_TOKEN, response.data.newToken);
          
          // Update the authorization header for the original request
          originalRequest.headers.Authorization = `Bearer ${response.data.newToken}`;
          
          // Retry the original request
          return apiClient(originalRequest);
        }
      } catch (refreshError) {
        // If token refresh fails, redirect to login
        localStorage.removeItem(STORAGE_KEYS.AUTH_TOKEN);
        localStorage.removeItem(STORAGE_KEYS.USER_INFO);
        window.location.href = '/login';
      }
    }
    
    return Promise.reject(error);
  }
);

// Authentication services
export const authService = {
  /**
   * Login with API key
   * @param {string} userName - The username
   * @param {string} apiKey - The API key
   * @returns {Promise} Response from API
   */
  loginWithApiKey: (userName, apiKey) => {
    return apiClient.post(API.ENDPOINTS.AUTH.LOGIN_API_KEY, { 
      userName,
      apiKey
    });
  },

  /**
   * Login with application credentials
   * @param {Object} credentials - The login credentials
   * @returns {Promise} Response from API
   */
  loginWithApp: (credentials) => {
    return apiClient.post(API.ENDPOINTS.AUTH.LOGIN_APP, credentials);
  },

  /**
   * Logout the current user
   * @returns {Promise} Response from API
   */
  logout: () => {
    return apiClient.post(API.ENDPOINTS.AUTH.LOGOUT);
  },

  /**
   * Validate the current user's session
   * @returns {Promise} Response from API
   */
  validate: () => {
    return apiClient.post(API.ENDPOINTS.AUTH.VALIDATE);
  }
};

// Account services
export const accountService = {
  /**
   * Search for accounts
   * @param {boolean} onlyActiveAccounts - Whether to only include active accounts
   * @returns {Promise} Response from API
   */
  searchAccounts: (onlyActiveAccounts = true) => {
    return apiClient.post(API.ENDPOINTS.ACCOUNT.SEARCH, { 
      onlyActiveAccounts 
    });
  }
};

// Contract services
export const contractService = {
  /**
   * Search for contracts
   * @param {Object} params - Search parameters
   * @returns {Promise} Response from API
   */
  searchContracts: (params) => {
    return apiClient.post(API.ENDPOINTS.CONTRACT.SEARCH, params);
  },

  /**
   * Search for a contract by ID
   * @param {string} contractId - The contract ID
   * @returns {Promise} Response from API
   */
  searchContractById: (contractId) => {
    return apiClient.post(API.ENDPOINTS.CONTRACT.SEARCH_BY_ID, { 
      contractId 
    });
  },

  /**
   * Get available contracts
   * @param {boolean} live - Whether to get live contracts
   * @returns {Promise} Response from API
   */
  getAvailableContracts: (live = true) => {
    return apiClient.post(API.ENDPOINTS.CONTRACT.AVAILABLE, { 
      live 
    });
  }
};

// History services
export const historyService = {
  /**
   * Retrieve bars for a contract
   * @param {Object} params - The bar retrieval parameters
   * @returns {Promise} Response from API
   */
  retrieveBars: (params) => {
    return apiClient.post(API.ENDPOINTS.HISTORY.RETRIEVE_BARS, params);
  }
};

// Order services
export const orderService = {
  /**
   * Search for orders
   * @param {Object} params - Search parameters
   * @returns {Promise} Response from API
   */
  searchOrders: (params) => {
    return apiClient.post(API.ENDPOINTS.ORDER.SEARCH, params);
  },

  /**
   * Search for open orders
   * @param {number} accountId - The account ID
   * @returns {Promise} Response from API
   */
  searchOpenOrders: (accountId) => {
    return apiClient.post(API.ENDPOINTS.ORDER.SEARCH_OPEN, { 
      accountId 
    });
  },

  /**
   * Place a new order
   * @param {Object} order - The order details
   * @returns {Promise} Response from API
   */
  placeOrder: (order) => {
    return apiClient.post(API.ENDPOINTS.ORDER.PLACE, order);
  },

  /**
   * Cancel an existing order
   * @param {number} accountId - The account ID
   * @param {number} orderId - The order ID
   * @returns {Promise} Response from API
   */
  cancelOrder: (accountId, orderId) => {
    return apiClient.post(API.ENDPOINTS.ORDER.CANCEL, { 
      accountId, 
      orderId 
    });
  },

  /**
   * Modify an existing order
   * @param {Object} params - The modification parameters
   * @returns {Promise} Response from API
   */
  modifyOrder: (params) => {
    return apiClient.post(API.ENDPOINTS.ORDER.MODIFY, params);
  }
};

// Position services
export const positionService = {
  /**
   * Search for open positions
   * @param {number} accountId - The account ID
   * @returns {Promise} Response from API
   */
  searchOpenPositions: (accountId) => {
    return apiClient.post(API.ENDPOINTS.POSITION.SEARCH_OPEN, { 
      accountId 
    });
  },

  /**
   * Close a contract position
   * @param {number} accountId - The account ID
   * @param {string} contractId - The contract ID
   * @returns {Promise} Response from API
   */
  closeContractPosition: (accountId, contractId) => {
    return apiClient.post(API.ENDPOINTS.POSITION.CLOSE_CONTRACT, {
      accountId,
      contractId
    });
  },

  /**
   * Partially close a contract position
   * @param {Object} params - The parameters for partial close
   * @returns {Promise} Response from API
   */
  partialCloseContractPosition: (params) => {
    return apiClient.post(API.ENDPOINTS.POSITION.PARTIAL_CLOSE_CONTRACT, params);
  }
};

// Status services
export const statusService = {
  /**
   * Ping the API to check if it's up
   * @returns {Promise} Response from API
   */
  ping: () => {
    return apiClient.get(API.ENDPOINTS.STATUS.PING);
  }
};

// Trade services
export const tradeService = {
  /**
   * Search for trades
   * @param {Object} params - Search parameters
   * @returns {Promise} Response from API
   */
  searchTrades: (params) => {
    return apiClient.post(API.ENDPOINTS.TRADE.SEARCH, params);
  }
};

export default {
  auth: authService,
  account: accountService,
  contract: contractService,
  history: historyService,
  order: orderService,
  position: positionService,
  status: statusService,
  trade: tradeService
};
