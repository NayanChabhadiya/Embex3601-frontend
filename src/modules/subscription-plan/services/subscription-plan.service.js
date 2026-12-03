import apiClient from "../../../services/api/apiClient.js";
import API_ENDPOINTS from "../../../services/api/endpoints.js";

// -----------------------------------------------------------------------------
// Subscription Plan Service
// -----------------------------------------------------------------------------

const subscriptionPlanService = Object.freeze({
  // Create Subscription Plan
  createSubscriptionPlan: async (payload) => {
    const response = await apiClient.post(
      API_ENDPOINTS.SUBSCRIPTION_PLAN.CREATE,
      payload,
    );

    return response.data;
  },

  // Get All Subscription Plans
  getSubscriptionPlans: async (params = {}) => {
    const response = await apiClient.get(API_ENDPOINTS.SUBSCRIPTION_PLAN.LIST, {
      params,
    });

    return response.data;
  },

  // Get Available Subscription Plans (Customer)
  getAvailableSubscriptionPlans: async (params = {}) => {
    const response = await apiClient.get(
      API_ENDPOINTS.SUBSCRIPTION_PLAN.AVAILABLE,
      {
        params,
      },
    );

    return response.data;
  },

  // Get Subscription Plan By ID
  getSubscriptionPlanById: async (planId) => {
    const response = await apiClient.get(
      API_ENDPOINTS.SUBSCRIPTION_PLAN.BY_ID(planId),
    );

    return response.data;
  },

  // Update Subscription Plan
  updateSubscriptionPlan: async (planId, payload) => {
    const response = await apiClient.patch(
      API_ENDPOINTS.SUBSCRIPTION_PLAN.BY_ID(planId),
      payload,
    );

    return response.data;
  },

  // Delete Subscription Plan (Soft Delete)
  deleteSubscriptionPlan: async (planId) => {
    const response = await apiClient.delete(
      API_ENDPOINTS.SUBSCRIPTION_PLAN.BY_ID(planId),
    );

    return response.data;
  },

  // Activate Subscription Plan
  activateSubscriptionPlan: async (planId) => {
    const response = await apiClient.patch(
      API_ENDPOINTS.SUBSCRIPTION_PLAN.ACTIVATE(planId),
    );

    return response.data;
  },

  // Deactivate Subscription Plan
  deactivateSubscriptionPlan: async (planId) => {
    const response = await apiClient.patch(
      API_ENDPOINTS.SUBSCRIPTION_PLAN.DEACTIVATE(planId),
    );

    return response.data;
  },
});

export default subscriptionPlanService;
