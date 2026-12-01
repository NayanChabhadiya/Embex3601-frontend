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
  // Feature Module
  // ---------------------------------------------------------------------------

  FEATURE: Object.freeze({
    BASE: "/features",
    LIST: "/features",
    CREATE: "/features",
    BY_ID: (featureId) => `/features/${encodeURIComponent(featureId)}`,
    BY_KEY: (key) => `/features/key/${encodeURIComponent(key)}`,
  }),
});

export default API_ENDPOINTS;
