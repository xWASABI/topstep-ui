/**
 * API endpoints based on the Topstep swagger documentation
 */
export const API = {
  BASE_URL: process.env.REACT_APP_API_URL || 'https://api.topstepx.com',
  ENDPOINTS: {
    // Auth endpoints
    AUTH: {
      LOGIN_API_KEY: '/api/Auth/loginKey',
      LOGIN_APP: '/api/Auth/loginApp',
      LOGOUT: '/api/Auth/logout',
      VALIDATE: '/api/Auth/validate'
    },
    // Account endpoints
    ACCOUNT: {
      SEARCH: '/api/Account/search'
    },
    // Contract endpoints
    CONTRACT: {
      SEARCH: '/api/Contract/search',
      SEARCH_BY_ID: '/api/Contract/searchById',
      AVAILABLE: '/api/Contract/available'
    },
    // History endpoints
    HISTORY: {
      RETRIEVE_BARS: '/api/History/retrieveBars'
    },
    // Order endpoints
    ORDER: {
      SEARCH: '/api/Order/search',
      SEARCH_OPEN: '/api/Order/searchOpen',
      PLACE: '/api/Order/place',
      CANCEL: '/api/Order/cancel',
      MODIFY: '/api/Order/modify'
    },
    // Position endpoints
    POSITION: {
      SEARCH_OPEN: '/api/Position/searchOpen',
      CLOSE_CONTRACT: '/api/Position/closeContract',
      PARTIAL_CLOSE_CONTRACT: '/api/Position/partialCloseContract'
    },
    // Status endpoint
    STATUS: {
      PING: '/api/Status/ping'
    },
    // Trade endpoints
    TRADE: {
      SEARCH: '/api/Trade/search'
    }
  }
};

/**
 * Error codes mapped from the API
 */
export const ERROR_CODES = {
  LOGIN: {
    SUCCESS: 0,
    USER_NOT_FOUND: 1,
    PASSWORD_VERIFICATION_FAILED: 2,
    INVALID_CREDENTIALS: 3,
    APP_NOT_FOUND: 4,
    APP_VERIFICATION_FAILED: 5,
    INVALID_DEVICE: 6,
    AGREEMENTS_NOT_SIGNED: 7,
    UNKNOWN_ERROR: 8,
    API_SUBSCRIPTION_NOT_FOUND: 9,
    API_KEY_AUTHENTICATION_DISABLED: 10
  },
  // Add other error codes as needed
};

/**
 * UI theme constants - Dark Theme
 */
export const THEME = {
  COLORS: {
    PRIMARY: '#3498db',           // Brighter blue for better contrast on dark
    SECONDARY: '#95a5a6',         // Lighter gray for secondary text
    SUCCESS: '#2ecc71',          // Brighter green for success indicators
    DANGER: '#e74c3c',           // Brighter red for error states
    WARNING: '#f39c12',          // Amber for warnings
    INFO: '#3498db',             // Bright blue for information
    LIGHT: '#2c2c2c',            // Dark gray for "light" backgrounds
    DARK: '#010101',             // Main background color
    WHITE: '#ecf0f1',            // Off-white for text
    BLACK: '#000000',            // Pure black
    BACKGROUND: '#010101',        // Main background color
    TEXT: '#ecf0f1',             // Light gray for main text
    BORDER: '#333333',           // Dark gray for borders
    CARD_BG: '#111111',          // Slightly lighter than background for cards
    INPUT_BG: '#1a1a1a',         // Slightly lighter for form elements
    HOVER: '#1c1c1c'             // Hover state color
  },
  FONTS: {
    PRIMARY: '"Roboto", "Helvetica", "Arial", sans-serif',
    SECONDARY: '"Open Sans", "Helvetica", "Arial", sans-serif',
  },
  SPACING: {
    XXSMALL: '0.25rem',
    XSMALL: '0.5rem',
    SMALL: '0.75rem',
    MEDIUM: '1rem',
    LARGE: '1.5rem',
    XLARGE: '2rem',
    XXLARGE: '3rem'
  },
  BREAKPOINTS: {
    XS: '0px',
    SM: '600px',
    MD: '960px',
    LG: '1280px',
    XL: '1920px'
  },
  SHADOWS: {
    NONE: 'none',
    SM: '0 1px 2px 0 rgba(0, 0, 0, 0.5)',
    MD: '0 4px 6px -1px rgba(0, 0, 0, 0.6), 0 2px 4px -1px rgba(0, 0, 0, 0.4)',
    LG: '0 10px 15px -3px rgba(0, 0, 0, 0.7), 0 4px 6px -2px rgba(0, 0, 0, 0.5)'
  },
  BORDER_RADIUS: {
    NONE: '0',
    SM: '0.125rem',
    DEFAULT: '0.25rem',
    MD: '0.375rem',
    LG: '0.5rem',
    FULL: '9999px'
  },
  TRANSITIONS: {
    DEFAULT: 'all 0.3s ease',
    FAST: 'all 0.15s ease'
  }
};

/**
 * Local storage keys
 */
export const STORAGE_KEYS = {
  AUTH_TOKEN: 'topstep_auth_token',
  USER_INFO: 'topstep_user_info',
  PREFERENCES: 'topstep_preferences'
};

/**
 * Routes configuration
 */
export const ROUTES = {
  HOME: '/',
  LOGIN: '/login',
  DASHBOARD: '/dashboard',
  ACCOUNTS: '/accounts',
  CONTRACTS: '/contracts',
  ORDERS: '/orders',
  ORDER_DETAIL: '/orders/:id',
  POSITIONS: '/positions',
  TRADES: '/trades',
  HISTORY: '/history',
  NOT_FOUND: '*'
};

/**
 * Order types from the API
 */
export const ORDER_TYPES = {
  UNKNOWN: 0,
  LIMIT: 1,
  MARKET: 2,
  STOP_LIMIT: 3,
  STOP: 4,
  TRAILING_STOP: 5,
  JOIN_BID: 6,
  JOIN_ASK: 7
};

/**
 * Order sides from the API
 */
export const ORDER_SIDES = {
  BID: 0,
  ASK: 1
};

/**
 * Order statuses from the API
 */
export const ORDER_STATUSES = {
  NONE: 0,
  OPEN: 1,
  FILLED: 2,
  CANCELLED: 3,
  EXPIRED: 4,
  REJECTED: 5,
  PENDING: 6
};

/**
 * Position types from the API
 */
export const POSITION_TYPES = {
  UNDEFINED: 0,
  LONG: 1,
  SHORT: 2
};

/**
 * Aggregate bar units from the API
 */
export const BAR_UNITS = {
  UNSPECIFIED: 0,
  SECOND: 1,
  MINUTE: 2,
  HOUR: 3,
  DAY: 4,
  WEEK: 5,
  MONTH: 6
};

/**
 * Contract definitions for the trading bot
 * These are standard contracts used in production
 */
export const CONTRACTS = {
  // Micro E-mini NASDAQ-100 Future September 2025
  MNQ_U25: {
    id: 'CON.F.US.MNQ.U25',
    name: 'MNQ U25',
    description: 'Micro E-mini NASDAQ-100 Future (Sep 2025)',
    exchangeCode: 'CME',
    symbol: 'MNQ',
    contractMonth: 'U25',
    contractSize: 2,
    tickSize: 0.25,
    tickValue: 0.50,
    category: 'INDEX'
  },
  // E-mini S&P 500 Future September 2025
  ES_U25: {
    id: 'CON.F.US.ES.U25',
    name: 'ES U25',
    description: 'E-mini S&P 500 Future (Sep 2025)',
    exchangeCode: 'CME',
    symbol: 'ES',
    contractMonth: 'U25',
    contractSize: 50,
    tickSize: 0.25,
    tickValue: 12.50,
    category: 'INDEX'
  },
  // Micro E-mini S&P 500 Future September 2025
  MES_U25: {
    id: 'CON.F.US.MES.U25',
    name: 'MES U25',
    description: 'Micro E-mini S&P 500 Future (Sep 2025)',
    exchangeCode: 'CME',
    symbol: 'MES',
    contractMonth: 'U25',
    contractSize: 5,
    tickSize: 0.25,
    tickValue: 1.25,
    category: 'INDEX'
  },
  // Crude Oil Future September 2025
  CL_U25: {
    id: 'CON.F.US.CL.U25',
    name: 'CL U25',
    description: 'Light Sweet Crude Oil Future (Sep 2025)',
    exchangeCode: 'NYMEX',
    symbol: 'CL',
    contractMonth: 'U25',
    contractSize: 1000,
    tickSize: 0.01,
    tickValue: 10.00,
    category: 'ENERGY'
  }
};
