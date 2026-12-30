import apiClient from "../../../services/api/apiClient.js";
import API_ENDPOINTS from "../../../services/api/endpoints.js";

// -----------------------------------------------------------------------------
// Trial Management Service
// -----------------------------------------------------------------------------

const trialManagementService = Object.freeze({
  // ---------------------------------------------------------------------------
  // Trial Configuration
  // ---------------------------------------------------------------------------

  // Create Configuration
  createConfiguration: async (payload) => {
    const response = await apiClient.post(
      API_ENDPOINTS.TRIAL_CONFIGURATION.CREATE,
      payload,
    );

    return response.data;
  },

  // Get All Configurations
  getConfigurations: async () => {
    const response = await apiClient.get(
      API_ENDPOINTS.TRIAL_CONFIGURATION.LIST,
    );

    return response.data;
  },

  // Get Configuration By ID
  getConfigurationById: async (configurationId) => {
    const response = await apiClient.get(
      API_ENDPOINTS.TRIAL_CONFIGURATION.BY_ID(configurationId),
    );

    return response.data;
  },

  // Update Configuration
  updateConfiguration: async (configurationId, payload) => {
    const response = await apiClient.patch(
      API_ENDPOINTS.TRIAL_CONFIGURATION.UPDATE(configurationId),
      payload,
    );

    return response.data;
  },

  // Update Configuration Status
  updateConfigurationStatus: async (configurationId, status) => {
    const response = await apiClient.patch(
      API_ENDPOINTS.TRIAL_CONFIGURATION.UPDATE_STATUS(configurationId),
      { status },
    );

    return response.data;
  },

  // Set Default Configuration
  setDefaultConfiguration: async (configurationId) => {
    const response = await apiClient.patch(
      API_ENDPOINTS.TRIAL_CONFIGURATION.SET_DEFAULT(configurationId),
    );

    return response.data;
  },

  // ---------------------------------------------------------------------------
  // Trial Allocation
  // ---------------------------------------------------------------------------

  // Check User Trial Eligibility
  checkEligibility: async (userId) => {
    const response = await apiClient.get(
      API_ENDPOINTS.TRIAL_ALLOCATION.ELIGIBILITY(userId),
    );

    return response.data;
  },

  // Get Trial Allocations By Account
  getTrialByAccount: async (accountId) => {
    const response = await apiClient.get(
      API_ENDPOINTS.TRIAL_ALLOCATION.BY_ACCOUNT(accountId),
    );

    return response.data;
  },

  // Get All Trial Allocations (Platform Admin Monitoring)
  getAllAllocations: async (params = {}) => {
    const response = await apiClient.get(API_ENDPOINTS.TRIAL_ALLOCATION.LIST, {
      params,
    });

    return response.data;
  },
});

export default trialManagementService;
