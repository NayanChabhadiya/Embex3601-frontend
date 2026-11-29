import apiClient from "../../../../services/api/apiClient.js";
import API_ENDPOINTS from "../../../../services/api/endpoints.js";

// -----------------------------------------------------------------------------
// Registration
// -----------------------------------------------------------------------------

const register = async (payload) => {
  const response = await apiClient.post(API_ENDPOINTS.AUTH.REGISTER, payload);

  return response.data;
};

// -----------------------------------------------------------------------------
// Email Verification
// -----------------------------------------------------------------------------

const verifyEmail = async (token) => {
  const response = await apiClient.post(API_ENDPOINTS.AUTH.VERIFY_EMAIL, {
    token,
  });

  return response.data;
};

// -----------------------------------------------------------------------------
// Login
// -----------------------------------------------------------------------------

const login = async (payload) => {
  const response = await apiClient.post(API_ENDPOINTS.AUTH.LOGIN, payload);

  return response.data;
};

// -----------------------------------------------------------------------------
// Refresh Token
// -----------------------------------------------------------------------------

const refresh = async () => {
  const response = await apiClient.post(API_ENDPOINTS.AUTH.REFRESH, {});

  return response.data;
};

// -----------------------------------------------------------------------------
// Logout Current Session
// -----------------------------------------------------------------------------

const logout = async () => {
  const response = await apiClient.post(API_ENDPOINTS.AUTH.LOGOUT, {});

  return response.data;
};

// -----------------------------------------------------------------------------
// Logout All Sessions
// -----------------------------------------------------------------------------

const logoutAll = async () => {
  const response = await apiClient.post(API_ENDPOINTS.AUTH.LOGOUT_ALL, {});

  return response.data;
};

// -----------------------------------------------------------------------------
// Current User
// -----------------------------------------------------------------------------

const me = async () => {
  const response = await apiClient.get(API_ENDPOINTS.AUTH.ME);

  return response.data;
};

// -----------------------------------------------------------------------------
// Auth Service
// -----------------------------------------------------------------------------

const AuthService = Object.freeze({
  register,
  verifyEmail,
  login,
  refresh,
  logout,
  logoutAll,
  me,
});

export default AuthService;
