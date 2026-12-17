import apiClient from "../../../services/api/apiClient.js";
import API_ENDPOINTS from "../../../services/api/endpoints.js";

// -----------------------------------------------------------------------------
// Subscription Request Service
// -----------------------------------------------------------------------------

const subscriptionRequestService = Object.freeze({
  // Create Subscription Request (Customer)
  createSubscriptionRequest: async (payload) => {
    const response = await apiClient.post(
      API_ENDPOINTS.SUBSCRIPTION_REQUEST.CREATE,
      payload,
    );

    return response.data;
  },

  // Get All Subscription Requests (Customer)
  getSubscriptionRequests: async (params = {}) => {
    const response = await apiClient.get(
      API_ENDPOINTS.SUBSCRIPTION_REQUEST.LIST,
      {
        params,
      },
    );

    return response.data;
  },

  // Get Subscription Request By ID
  getSubscriptionRequestById: async (requestId) => {
    const response = await apiClient.get(
      API_ENDPOINTS.SUBSCRIPTION_REQUEST.BY_ID(requestId),
    );

    return response.data;
  },

  // Get All Subscription Requests (Platform Admin)
  getAdminSubscriptionRequests: async (params = {}) => {
    const response = await apiClient.get(
      API_ENDPOINTS.SUBSCRIPTION_REQUEST.ADMIN_LIST,
      {
        params,
      },
    );

    return response.data;
  },

  // Approve Subscription Request (Platform Admin)
  approveSubscriptionRequest: async (requestId, payload = {}) => {
    const response = await apiClient.patch(
      API_ENDPOINTS.SUBSCRIPTION_REQUEST.APPROVE(requestId),
      payload,
    );

    return response.data;
  },

  // Reject Subscription Request (Platform Admin)
  rejectSubscriptionRequest: async (requestId, payload) => {
    const response = await apiClient.patch(
      API_ENDPOINTS.SUBSCRIPTION_REQUEST.REJECT(requestId),
      payload,
    );

    return response.data;
  },
});

export default subscriptionRequestService;
