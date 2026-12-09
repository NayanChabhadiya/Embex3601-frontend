import apiClient from "../../../services/api/apiClient.js";
import API_ENDPOINTS from "../../../services/api/endpoints.js";

// -----------------------------------------------------------------------------
// Account Membership Service
// -----------------------------------------------------------------------------

const accountMembershipService = Object.freeze({
  // Search Eligible Customer By Email
  searchEligibleCustomer: async (accountId, email) => {
    const response = await apiClient.post(
      API_ENDPOINTS.ACCOUNT_MEMBERSHIP.SEARCH_USER(accountId),
      { email },
    );

    return response.data;
  },

  // Create Membership
  createMembership: async (accountId, payload) => {
    const response = await apiClient.post(
      API_ENDPOINTS.ACCOUNT_MEMBERSHIP.CREATE(accountId),
      payload,
    );

    return response.data;
  },

  // Get All Memberships
  getMemberships: async (accountId, params = {}) => {
    const response = await apiClient.get(
      API_ENDPOINTS.ACCOUNT_MEMBERSHIP.LIST(accountId),
      { params },
    );

    return response.data;
  },

  // Get Membership By ID
  getMembershipById: async (accountId, membershipId) => {
    const response = await apiClient.get(
      API_ENDPOINTS.ACCOUNT_MEMBERSHIP.BY_ID(accountId, membershipId),
    );

    return response.data;
  },

  // Update Membership
  updateMembership: async (accountId, membershipId, payload) => {
    const response = await apiClient.patch(
      API_ENDPOINTS.ACCOUNT_MEMBERSHIP.UPDATE(accountId, membershipId),
      payload,
    );

    return response.data;
  },

  // Revoke Membership
  revokeMembership: async (accountId, membershipId) => {
    const response = await apiClient.delete(
      API_ENDPOINTS.ACCOUNT_MEMBERSHIP.REVOKE(accountId, membershipId),
    );

    return response.data;
  },
});

export default accountMembershipService;
