import apiClient from "../../../services/api/apiClient.js";
import API_ENDPOINTS from "../../../services/api/endpoints.js";

// -----------------------------------------------------------------------------
// Account Membership Service
// -----------------------------------------------------------------------------

const accountMembershipService = Object.freeze({
  // ---------------------------------------------------------------------------
  // Get My Memberships
  // ---------------------------------------------------------------------------

  getMyMemberships: async () => {
    const response = await apiClient.get(
      API_ENDPOINTS.ACCOUNT_MEMBERSHIP.MY_MEMBERSHIPS,
    );

    return response.data;
  },

  // ---------------------------------------------------------------------------
  // Get Account Memberships
  // ---------------------------------------------------------------------------

  getByAccount: async (accountId) => {
    const response = await apiClient.get(
      API_ENDPOINTS.ACCOUNT_MEMBERSHIP.BY_ACCOUNT(accountId),
    );

    return response.data;
  },

  // ---------------------------------------------------------------------------
  // Get Membership Management Context
  // ---------------------------------------------------------------------------

  getManagementContext: async (accountId) => {
    const response = await apiClient.get(
      API_ENDPOINTS.ACCOUNT_MEMBERSHIP.MANAGEMENT_CONTEXT(accountId),
    );

    return response.data;
  },

  // ---------------------------------------------------------------------------
  // Find Eligible Customer By Email
  // ---------------------------------------------------------------------------

  findEligibleCustomerByEmail: async (accountId, email) => {
    const response = await apiClient.get(
      API_ENDPOINTS.ACCOUNT_MEMBERSHIP.CUSTOMER_LOOKUP(accountId),
      {
        params: { email },
      },
    );

    return response.data;
  },

  // ---------------------------------------------------------------------------
  // Create Membership
  // ---------------------------------------------------------------------------

  createMembership: async (accountId, payload) => {
    const response = await apiClient.post(
      API_ENDPOINTS.ACCOUNT_MEMBERSHIP.CREATE(accountId),
      payload,
    );

    return response.data;
  },

  // ---------------------------------------------------------------------------
  // Update Membership Role
  // ---------------------------------------------------------------------------

  updateMembershipRole: async (accountId, membershipId, payload) => {
    const response = await apiClient.patch(
      API_ENDPOINTS.ACCOUNT_MEMBERSHIP.UPDATE_ROLE(accountId, membershipId),
      payload,
    );

    return response.data;
  },

  // ---------------------------------------------------------------------------
  // Update Membership Status
  // ---------------------------------------------------------------------------

  updateMembershipStatus: async (accountId, membershipId, payload) => {
    const response = await apiClient.patch(
      API_ENDPOINTS.ACCOUNT_MEMBERSHIP.UPDATE_STATUS(accountId, membershipId),
      payload,
    );

    return response.data;
  },

  // ---------------------------------------------------------------------------
  // Revoke Membership
  // ---------------------------------------------------------------------------

  revokeMembership: async (accountId, membershipId) => {
    const response = await apiClient.patch(
      API_ENDPOINTS.ACCOUNT_MEMBERSHIP.REVOKE(accountId, membershipId),
    );

    return response.data;
  },
});

export default accountMembershipService;
