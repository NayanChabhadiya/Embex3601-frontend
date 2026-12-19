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

  // ---------------------------------------------------------------------------
  // Subscription Plan Module
  // ---------------------------------------------------------------------------

  SUBSCRIPTION_PLAN: Object.freeze({
    BASE: "/subscription-plans",
    LIST: "/subscription-plans",
    AVAILABLE: "/subscription-plans/available",
    CREATE: "/subscription-plans",
    BY_ID: (planId) => `/subscription-plans/${encodeURIComponent(planId)}`,
    ACTIVATE: (planId) =>
      `/subscription-plans/${encodeURIComponent(planId)}/activate`,
    DEACTIVATE: (planId) =>
      `/subscription-plans/${encodeURIComponent(planId)}/deactivate`,
  }),

  // ---------------------------------------------------------------------------
  // Plan Feature Module
  // ---------------------------------------------------------------------------

  PLAN_FEATURE: Object.freeze({
    BASE: "/plan-features",
    LIST: "/plan-features",
    CREATE: "/plan-features",
    BY_ID: (planFeatureId) =>
      `/plan-features/${encodeURIComponent(planFeatureId)}`,
    ENABLE: (planFeatureId) =>
      `/plan-features/${encodeURIComponent(planFeatureId)}/enable`,
    DISABLE: (planFeatureId) =>
      `/plan-features/${encodeURIComponent(planFeatureId)}/disable`,
  }),

  // ---------------------------------------------------------------------------
  // Customer Subscription Module
  // ---------------------------------------------------------------------------

  CUSTOMER_SUBSCRIPTION: Object.freeze({
    BASE: "/customer-subscriptions",
    LIST: "/customer-subscriptions",
    BY_ID: (subscriptionId) =>
      `/customer-subscriptions/${encodeURIComponent(subscriptionId)}`,

    CANCEL: (subscriptionId) =>
      `/customer-subscriptions/${encodeURIComponent(subscriptionId)}/cancel`,
    SUSPEND: (subscriptionId) =>
      `/customer-subscriptions/${encodeURIComponent(subscriptionId)}/suspend`,
  }),

  // ---------------------------------------------------------------------------
  // Subscription Request Module
  // ---------------------------------------------------------------------------

  SUBSCRIPTION_REQUEST: Object.freeze({
    BASE: "/subscription-requests",
    LIST: "/subscription-requests",
    CREATE: "/subscription-requests",

    ADMIN_LIST: "/subscription-requests/admin",

    BY_ID: (requestId) =>
      `/subscription-requests/${encodeURIComponent(requestId)}`,

    APPROVE: (requestId) =>
      `/subscription-requests/${encodeURIComponent(requestId)}/approve`,

    REJECT: (requestId) =>
      `/subscription-requests/${encodeURIComponent(requestId)}/reject`,
  }),

  // ---------------------------------------------------------------------------
  // Subscription Entitlement Module
  // ---------------------------------------------------------------------------

  SUBSCRIPTION_ENTITLEMENT: Object.freeze({
    BASE: "/subscription-entitlements",
    CURRENT: "/subscription-entitlements",
  }),

  // ---------------------------------------------------------------------------
  // Trial Configuration Module
  // ---------------------------------------------------------------------------

  TRIAL_CONFIGURATION: Object.freeze({
    BASE: "/trial-configurations",
    LIST: "/trial-configurations",
    CREATE: "/trial-configurations",

    ACTIVE: "/trial-configurations/active",
    DEFAULT: "/trial-configurations/default",

    BY_ID: (configurationId) =>
      `/trial-configurations/${encodeURIComponent(configurationId)}`,

    SET_DEFAULT: (configurationId) =>
      `/trial-configurations/${encodeURIComponent(configurationId)}/default`,
  }),
  // ---------------------------------------------------------------------------
  // Account Module
  // ---------------------------------------------------------------------------

  ACCOUNT: Object.freeze({
    BASE: "/accounts",
    LIST: "/accounts",
    CREATE: "/accounts",
    BY_ID: (accountId) => `/accounts/${encodeURIComponent(accountId)}`,
  }),

  // ---------------------------------------------------------------------------
  // Role Module
  // ---------------------------------------------------------------------------

  ROLE: Object.freeze({
    BASE: (accountId) => `/accounts/${encodeURIComponent(accountId)}/roles`,

    LIST: (accountId) => `/accounts/${encodeURIComponent(accountId)}/roles`,

    CREATE: (accountId) => `/accounts/${encodeURIComponent(accountId)}/roles`,

    BY_ID: (accountId, roleId) =>
      `/accounts/${encodeURIComponent(accountId)}/roles/${encodeURIComponent(roleId)}`,

    BY_CODE: (accountId, code) =>
      `/accounts/${encodeURIComponent(accountId)}/roles/code/${encodeURIComponent(code)}`,

    UPDATE: (accountId, roleId) =>
      `/accounts/${encodeURIComponent(accountId)}/roles/${encodeURIComponent(roleId)}`,

    DELETE: (accountId, roleId) =>
      `/accounts/${encodeURIComponent(accountId)}/roles/${encodeURIComponent(roleId)}`,
  }),

  // ---------------------------------------------------------------------------
  // Role Permission Module
  // ---------------------------------------------------------------------------

  ROLE_PERMISSION: Object.freeze({
    AVAILABLE: (accountId) =>
      `/accounts/${encodeURIComponent(accountId)}/permissions`,

    BASE: (accountId, roleId) =>
      `/accounts/${encodeURIComponent(accountId)}/roles/${encodeURIComponent(roleId)}/permissions`,

    LIST: (accountId, roleId) =>
      `/accounts/${encodeURIComponent(accountId)}/roles/${encodeURIComponent(roleId)}/permissions`,

    ASSIGN: (accountId, roleId) =>
      `/accounts/${encodeURIComponent(accountId)}/roles/${encodeURIComponent(roleId)}/permissions`,

    UPDATE: (accountId, mappingId) =>
      `/accounts/${encodeURIComponent(accountId)}/role-permissions/${encodeURIComponent(mappingId)}`,

    REMOVE: (accountId, mappingId) =>
      `/accounts/${encodeURIComponent(accountId)}/role-permissions/${encodeURIComponent(mappingId)}`,
  }),

  // ---------------------------------------------------------------------------
  // Account Membership Module
  // ---------------------------------------------------------------------------

  ACCOUNT_MEMBERSHIP: Object.freeze({
    BASE: (accountId) =>
      `/accounts/${encodeURIComponent(accountId)}/memberships`,

    LIST: (accountId) =>
      `/accounts/${encodeURIComponent(accountId)}/memberships`,

    CREATE: (accountId) =>
      `/accounts/${encodeURIComponent(accountId)}/memberships`,

    BY_ID: (accountId, membershipId) =>
      `/accounts/${encodeURIComponent(accountId)}/memberships/${encodeURIComponent(membershipId)}`,

    UPDATE: (accountId, membershipId) =>
      `/accounts/${encodeURIComponent(accountId)}/memberships/${encodeURIComponent(membershipId)}`,

    REVOKE: (accountId, membershipId) =>
      `/accounts/${encodeURIComponent(accountId)}/memberships/${encodeURIComponent(membershipId)}`,

    SEARCH_USER: (accountId) =>
      `/accounts/${encodeURIComponent(accountId)}/memberships/search-user`,
  }),

  // ---------------------------------------------------------------------------
  // Permission Module
  // ---------------------------------------------------------------------------

  PERMISSION: Object.freeze({
    BASE: "/permissions",

    LIST: "/permissions",

    CREATE: "/permissions",

    BY_ID: (permissionId) => `/permissions/${encodeURIComponent(permissionId)}`,

    BY_CODE: (code) => `/permissions/code/${encodeURIComponent(code)}`,

    UPDATE: (permissionId) =>
      `/permissions/${encodeURIComponent(permissionId)}`,

    DELETE: (permissionId) =>
      `/permissions/${encodeURIComponent(permissionId)}`,
  }),
});

export default API_ENDPOINTS;
