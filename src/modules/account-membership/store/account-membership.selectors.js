export const selectAccountMembershipState = (state) => state.accountMembership;

export const selectMemberships = (state) => state.accountMembership.memberships;

export const selectMyMemberships = (state) =>
  state.accountMembership.myMemberships;

export const selectCurrentMembership = (state) =>
  state.accountMembership.currentMembership;

export const selectAccountMembershipLoading = (state) =>
  state.accountMembership.loading;

export const selectAccountMembershipSubmitting = (state) =>
  state.accountMembership.submitting;

export const selectAccountMembershipError = (state) =>
  state.accountMembership.error;

// -----------------------------------------------------------------------------
// Eligible Customer Lookup
// -----------------------------------------------------------------------------

export const selectEligibleCustomer = (state) =>
  state.accountMembership.eligibleCustomer;

export const selectCustomerLookupLoading = (state) =>
  state.accountMembership.customerLookupLoading;

// -----------------------------------------------------------------------------
// Membership Management Context
// -----------------------------------------------------------------------------

export const selectMembershipManagementContext = (state) =>
  state.accountMembership.managementContext;

export const selectMembershipPermissions = (state) =>
  state.accountMembership.permissions;

export const selectMembershipAccess = (state) => state.accountMembership.access;

// -----------------------------------------------------------------------------
// Assignable Account Roles
// -----------------------------------------------------------------------------

export const selectAccountRoles = (state) => state.accountMembership.roles;

export const selectAccountRolesLoading = (state) =>
  state.accountMembership.rolesLoading;
