import apiClient from "../../../services/api/apiClient.js";
import API_ENDPOINTS from "../../../services/api/endpoints.js";

// -----------------------------------------------------------------------------
// Trial Configuration Service
// -----------------------------------------------------------------------------

const trialConfigurationService = Object.freeze({
  // Create Trial Configuration
  createConfiguration: async (payload) => {
    const response = await apiClient.post(
      API_ENDPOINTS.TRIAL_CONFIGURATION.CREATE,
      payload,
    );

    return response.data;
  },

  // Get All Trial Configurations
  getConfigurations: async (params = {}) => {
    const response = await apiClient.get(
      API_ENDPOINTS.TRIAL_CONFIGURATION.LIST,
      {
        params,
      },
    );

    return response.data;
  },

  // Get Active Trial Configuration
  getActiveConfiguration: async () => {
    const response = await apiClient.get(
      API_ENDPOINTS.TRIAL_CONFIGURATION.ACTIVE,
    );

    return response.data;
  },

  // Get Default Trial Configuration
  getDefaultConfiguration: async () => {
    const response = await apiClient.get(
      API_ENDPOINTS.TRIAL_CONFIGURATION.DEFAULT,
    );

    return response.data;
  },

  // Get Trial Configuration By ID
  getConfigurationById: async (configurationId) => {
    const response = await apiClient.get(
      API_ENDPOINTS.TRIAL_CONFIGURATION.BY_ID(configurationId),
    );

    return response.data;
  },

  // Update Trial Configuration
  updateConfiguration: async (configurationId, payload) => {
    const response = await apiClient.patch(
      API_ENDPOINTS.TRIAL_CONFIGURATION.BY_ID(configurationId),
      payload,
    );

    return response.data;
  },

  // Set Default Trial Configuration
  setDefaultConfiguration: async (configurationId, payload) => {
    const response = await apiClient.patch(
      API_ENDPOINTS.TRIAL_CONFIGURATION.SET_DEFAULT(configurationId),
      payload,
    );

    return response.data;
  },
});

export default trialConfigurationService;
