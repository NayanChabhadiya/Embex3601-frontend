import apiClient from "../../../services/api/apiClient.js";
import API_ENDPOINTS from "../../../services/api/endpoints.js";

// -----------------------------------------------------------------------------
// Plan Feature Service
// -----------------------------------------------------------------------------

const planFeatureService = Object.freeze({
  // Create Plan Feature
  createPlanFeature: async (payload) => {
    const response = await apiClient.post(
      API_ENDPOINTS.PLAN_FEATURE.CREATE,
      payload,
    );

    return response.data;
  },

  // Get All Plan Features
  getPlanFeatures: async (params = {}) => {
    const response = await apiClient.get(API_ENDPOINTS.PLAN_FEATURE.LIST, {
      params,
    });

    return response.data;
  },

  // Get Plan Feature By ID
  getPlanFeatureById: async (planFeatureId) => {
    const response = await apiClient.get(
      API_ENDPOINTS.PLAN_FEATURE.BY_ID(planFeatureId),
    );

    return response.data;
  },

  // Update Plan Feature
  updatePlanFeature: async (planFeatureId, payload) => {
    const response = await apiClient.patch(
      API_ENDPOINTS.PLAN_FEATURE.BY_ID(planFeatureId),
      payload,
    );

    return response.data;
  },

  // Delete Plan Feature (Soft Delete)
  deletePlanFeature: async (planFeatureId) => {
    const response = await apiClient.delete(
      API_ENDPOINTS.PLAN_FEATURE.BY_ID(planFeatureId),
    );

    return response.data;
  },

  // Enable Plan Feature
  enablePlanFeature: async (planFeatureId) => {
    const response = await apiClient.patch(
      API_ENDPOINTS.PLAN_FEATURE.ENABLE(planFeatureId),
    );

    return response.data;
  },

  // Disable Plan Feature
  disablePlanFeature: async (planFeatureId) => {
    const response = await apiClient.patch(
      API_ENDPOINTS.PLAN_FEATURE.DISABLE(planFeatureId),
    );

    return response.data;
  },
});

export default planFeatureService;
