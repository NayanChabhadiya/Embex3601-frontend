import apiClient from "../../../services/api/apiClient.js";
import API_ENDPOINTS from "../../../services/api/endpoints.js";

// -----------------------------------------------------------------------------
// Platform Admin Service
// -----------------------------------------------------------------------------

const platformAdminService = Object.freeze({
  // ---------------------------------------------------------------------------
  // Get Platform Admin Profile
  // ---------------------------------------------------------------------------

  getProfile: async () => {
    const response = await apiClient.get(API_ENDPOINTS.PLATFORM_ADMIN.PROFILE);

    return response.data;
  },

  // ---------------------------------------------------------------------------
  // Get Accounts
  // ---------------------------------------------------------------------------

  getAccounts: async (params = {}) => {
    const response = await apiClient.get(
      API_ENDPOINTS.PLATFORM_ADMIN.ACCOUNTS,
      { params },
    );

    return response.data;
  },
});

export default platformAdminService;
