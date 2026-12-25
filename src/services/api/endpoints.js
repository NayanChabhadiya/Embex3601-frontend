const API_ENDPOINTS = Object.freeze({
  // ---------------------------------------------------------------------------
  // Auth Module
  // ---------------------------------------------------------------------------

  AUTH: Object.freeze({
    REGISTER: "/users/register",
    VERIFY_EMAIL: "/users/verify-email",
    LOGIN: "/auth/login",
    REFRESH: "/auth/refresh",
    LOGOUT: "/auth/logout",
    LOGOUT_ALL: "/auth/logout-all",
    ME: "/auth/me",
  }),

  // ---------------------------------------------------------------------------
  // Platform Admin Module
  // ---------------------------------------------------------------------------

  PLATFORM_ADMIN: Object.freeze({
    PROFILE: "/platform-admin/me",
  }),

  // ---------------------------------------------------------------------------
  // Account Module
  // ---------------------------------------------------------------------------

  ACCOUNT: Object.freeze({
    CREATE: "/accounts",
    MY_ACCOUNTS: "/accounts",
    BY_ID: (accountId) => `/accounts/${accountId}`,
    UPDATE: (accountId) => `/accounts/${accountId}`,
    CLOSE: (accountId) => `/accounts/${accountId}/close`,
  }),
});

export default API_ENDPOINTS;
