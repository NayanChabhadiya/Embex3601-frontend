import apiClient from "../../../services/api/apiClient.js";
import API_ENDPOINTS from "../../../services/api/endpoints.js";

// -----------------------------------------------------------------------------
// Subscription Entitlement Service
// -----------------------------------------------------------------------------

const subscriptionEntitlementService = Object.freeze({
  // Get Current Account Subscription Entitlement
  getCurrentSubscriptionEntitlement: async (accountId) => {
    if (!accountId || typeof accountId !== "string") {
      throw new Error("A valid Account ID is required.");
    }

    const response = await apiClient.get(
      API_ENDPOINTS.SUBSCRIPTION_ENTITLEMENT.CURRENT,
      {
        params: {
          accountId,
        },
      },
    );

    return response.data;
  },
});

export default subscriptionEntitlementService;
