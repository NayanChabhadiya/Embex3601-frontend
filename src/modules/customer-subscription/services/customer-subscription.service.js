import apiClient from "../../../services/api/apiClient.js";
import API_ENDPOINTS from "../../../services/api/endpoints.js";

// -----------------------------------------------------------------------------
// Customer Subscription Service
// -----------------------------------------------------------------------------

const customerSubscriptionService = Object.freeze({
  // Get All Customer Subscriptions
  getCustomerSubscriptions: async (params = {}) => {
    const response = await apiClient.get(
      API_ENDPOINTS.CUSTOMER_SUBSCRIPTION.LIST,
      { params },
    );

    return response.data;
  },

  // Get Customer Subscription By ID
  getCustomerSubscriptionById: async (subscriptionId) => {
    const response = await apiClient.get(
      API_ENDPOINTS.CUSTOMER_SUBSCRIPTION.BY_ID(subscriptionId),
    );

    return response.data;
  },

  // Cancel Customer Subscription
  cancelCustomerSubscription: async (subscriptionId, payload = {}) => {
    const response = await apiClient.patch(
      API_ENDPOINTS.CUSTOMER_SUBSCRIPTION.CANCEL(subscriptionId),
      payload,
    );

    return response.data;
  },

  // Suspend Customer Subscription (Platform Admin)
  suspendCustomerSubscription: async (subscriptionId, payload = {}) => {
    const response = await apiClient.patch(
      API_ENDPOINTS.CUSTOMER_SUBSCRIPTION.SUSPEND(subscriptionId),
      payload,
    );

    return response.data;
  },
});

export default customerSubscriptionService;
