import apiClient from "../../../services/api/apiClient.js";
import API_ENDPOINTS from "../../../services/api/endpoints.js";

// -----------------------------------------------------------------------------
// Feature Service
// -----------------------------------------------------------------------------

const featureService = Object.freeze({
  // Create Feature
  createFeature: async (payload) => {
    const response = await apiClient.post(
      API_ENDPOINTS.FEATURE.CREATE,
      payload,
    );

    return response.data;
  },

  // Get All Features
  getFeatures: async (params = {}) => {
    const response = await apiClient.get(API_ENDPOINTS.FEATURE.LIST, {
      params,
    });

    return response.data;
  },

  // Get Feature By ID
  getFeatureById: async (featureId) => {
    const response = await apiClient.get(
      API_ENDPOINTS.FEATURE.BY_ID(featureId),
    );

    return response.data;
  },

  // Update Feature
  updateFeature: async (featureId, payload) => {
    const response = await apiClient.patch(
      API_ENDPOINTS.FEATURE.UPDATE(featureId),
      payload,
    );

    return response.data;
  },

  // Update Feature Status
  updateFeatureStatus: async (featureId, status) => {
    const response = await apiClient.patch(
      API_ENDPOINTS.FEATURE.UPDATE_STATUS(featureId),
      { status },
    );

    return response.data;
  },

  // Delete Feature
  deleteFeature: async (featureId) => {
    const response = await apiClient.delete(
      API_ENDPOINTS.FEATURE.DELETE(featureId),
    );

    return response.data;
  },
});

export default featureService;
