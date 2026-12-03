import apiClient from "../../../services/api/apiClient.js";
import API_ENDPOINTS from "../../../services/api/endpoints.js";

// -----------------------------------------------------------------------------
// Subscription Entitlement Service
// -----------------------------------------------------------------------------

const subscriptionEntitlementService = Object.freeze({
  // Get Current Customer Subscription Entitlement
  getCurrentSubscriptionEntitlement: async () => {
    const response = await apiClient.get(
      API_ENDPOINTS.SUBSCRIPTION_ENTITLEMENT.CURRENT,
    );

    return response.data;
  },
});

export default subscriptionEntitlementService;
