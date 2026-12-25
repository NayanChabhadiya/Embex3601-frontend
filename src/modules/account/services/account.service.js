import apiClient from "../../../services/api/apiClient.js";
import API_ENDPOINTS from "../../../services/api/endpoints.js";

// -----------------------------------------------------------------------------
// Account Service
// -----------------------------------------------------------------------------

const accountService = Object.freeze({
  // ---------------------------------------------------------------------------
  // Create Account
  // ---------------------------------------------------------------------------

  createAccount: async (payload) => {
    const response = await apiClient.post(
      API_ENDPOINTS.ACCOUNT.CREATE,
      payload,
    );

    return response.data;
  },

  // ---------------------------------------------------------------------------
  // Get My Accounts
  // ---------------------------------------------------------------------------

  getMyAccounts: async () => {
    const response = await apiClient.get(API_ENDPOINTS.ACCOUNT.MY_ACCOUNTS);

    return response.data;
  },

  // ---------------------------------------------------------------------------
  // Get Account By ID
  // ---------------------------------------------------------------------------

  getAccountById: async (accountId) => {
    const response = await apiClient.get(
      API_ENDPOINTS.ACCOUNT.BY_ID(accountId),
    );

    return response.data;
  },

  // ---------------------------------------------------------------------------
  // Update Account
  // ---------------------------------------------------------------------------

  updateAccount: async (accountId, payload) => {
    const response = await apiClient.patch(
      API_ENDPOINTS.ACCOUNT.UPDATE(accountId),
      payload,
    );

    return response.data;
  },

  // ---------------------------------------------------------------------------
  // Close Account
  // ---------------------------------------------------------------------------

  closeAccount: async (accountId) => {
    const response = await apiClient.patch(
      API_ENDPOINTS.ACCOUNT.CLOSE(accountId),
    );

    return response.data;
  },
});

export default accountService;
