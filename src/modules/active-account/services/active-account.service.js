import apiClient from "../../../services/api/apiClient.js";
import API_ENDPOINTS from "../../../services/api/endpoints.js";

// -----------------------------------------------------------------------------
// Active Account Service
// -----------------------------------------------------------------------------

const activeAccountService = Object.freeze({
  // Get Accessible Accounts
  getAccounts: async (params = {}) => {
    const response = await apiClient.get(API_ENDPOINTS.ACCOUNT.LIST, {
      params,
    });

    return response.data;
  },

  // Get Account Details
  getAccountById: async (accountId) => {
    if (!accountId || typeof accountId !== "string") {
      throw new Error("A valid Account ID is required.");
    }

    const response = await apiClient.get(
      API_ENDPOINTS.ACCOUNT.BY_ID(accountId),
    );

    return response.data;
  },
});

export default activeAccountService;
