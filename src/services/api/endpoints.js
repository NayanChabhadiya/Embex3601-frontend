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
    ACCOUNTS: "/platform-admin/accounts",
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

  // ---------------------------------------------------------------------------
  // Account Membership Module
  // ---------------------------------------------------------------------------

  ACCOUNT_MEMBERSHIP: Object.freeze({
    MY_MEMBERSHIPS: "/account-memberships/my",
    BY_ACCOUNT: (accountId) => `/account-memberships/account/${accountId}`,
    MANAGEMENT_CONTEXT: (accountId) =>
      `/account-memberships/account/${accountId}/management-context`,
    CUSTOMER_LOOKUP: (accountId) =>
      `/account-memberships/account/${accountId}/customer-lookup`,
    CREATE: (accountId) => `/account-memberships/account/${accountId}`,
    UPDATE_ROLE: (accountId, membershipId) =>
      `/account-memberships/account/${accountId}/${membershipId}/role`,
    UPDATE_STATUS: (accountId, membershipId) =>
      `/account-memberships/account/${accountId}/${membershipId}/status`,
    REVOKE: (accountId, membershipId) =>
      `/account-memberships/account/${accountId}/${membershipId}/revoke`,
  }),

  // ---------------------------------------------------------------------------
  // Role Module
  // ---------------------------------------------------------------------------

  ROLE: Object.freeze({
    BY_ACCOUNT: (accountId) => `/roles/account/${accountId}`,
    CREATE: (accountId) => `/roles/account/${accountId}`,
    BY_ID: (accountId, roleId) => `/roles/account/${accountId}/${roleId}`,
    UPDATE: (accountId, roleId) => `/roles/account/${accountId}/${roleId}`,
    UPDATE_STATUS: (accountId, roleId) =>
      `/roles/account/${accountId}/${roleId}/status`,
    DELETE: (accountId, roleId) => `/roles/account/${accountId}/${roleId}`,
  }),

  // ---------------------------------------------------------------------------
  // Feature Module
  // ---------------------------------------------------------------------------

  FEATURE: Object.freeze({
    CREATE: "/features",
    LIST: "/features",
    BY_ID: (featureId) => `/features/${featureId}`,
    UPDATE: (featureId) => `/features/${featureId}`,
    UPDATE_STATUS: (featureId) => `/features/${featureId}/status`,
    DELETE: (featureId) => `/features/${featureId}`,
  }),

  // ---------------------------------------------------------------------------
  // Trial Configuration Module
  // ---------------------------------------------------------------------------

  TRIAL_CONFIGURATION: Object.freeze({
    CREATE: "/trial-configurations",
    LIST: "/trial-configurations",
    BY_ID: (configurationId) => `/trial-configurations/${configurationId}`,
    UPDATE: (configurationId) => `/trial-configurations/${configurationId}`,
    UPDATE_STATUS: (configurationId) =>
      `/trial-configurations/${configurationId}/status`,
    SET_DEFAULT: (configurationId) =>
      `/trial-configurations/${configurationId}/default`,
  }),

  // ---------------------------------------------------------------------------
  // Trial Allocation Module
  // ---------------------------------------------------------------------------

  TRIAL_ALLOCATION: Object.freeze({
    LIST: "/trial-allocations",
    ELIGIBILITY: (userId) => `/trial-allocations/eligibility/${userId}`,
    BY_ACCOUNT: (accountId) => `/trial-allocations/accounts/${accountId}`,
  }),
});

export default API_ENDPOINTS;
