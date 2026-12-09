const selectAccountMembershipState = (state) => state.accountMembership;

// -----------------------------------------------------------------------------
// Membership Data
// -----------------------------------------------------------------------------

export const selectMemberships = (state) =>
  selectAccountMembershipState(state)?.memberships ?? [];

export const selectSelectedMembership = (state) =>
  selectAccountMembershipState(state)?.selectedMembership ?? null;

// -----------------------------------------------------------------------------
// Searched User
// -----------------------------------------------------------------------------

export const selectSearchedUser = (state) =>
  selectAccountMembershipState(state)?.searchedUser ?? null;

// -----------------------------------------------------------------------------
// Pagination
// -----------------------------------------------------------------------------

export const selectMembershipPagination = (state) =>
  selectAccountMembershipState(state)?.pagination ?? null;

// -----------------------------------------------------------------------------
// Loading
// -----------------------------------------------------------------------------

export const selectMembershipLoading = (state) =>
  selectAccountMembershipState(state)?.loading ?? {};

export const selectMembershipSearchUserLoading = (state) =>
  selectAccountMembershipState(state)?.loading?.searchUser ?? false;

export const selectMembershipListLoading = (state) =>
  selectAccountMembershipState(state)?.loading?.list ?? false;

export const selectMembershipCreateLoading = (state) =>
  selectAccountMembershipState(state)?.loading?.create ?? false;

export const selectMembershipDetailsLoading = (state) =>
  selectAccountMembershipState(state)?.loading?.details ?? false;

export const selectMembershipUpdateLoading = (state) =>
  selectAccountMembershipState(state)?.loading?.update ?? false;

export const selectMembershipRevokeLoading = (state) =>
  selectAccountMembershipState(state)?.loading?.revoke ?? false;

// -----------------------------------------------------------------------------
// Errors
// -----------------------------------------------------------------------------

export const selectMembershipError = (state) =>
  selectAccountMembershipState(state)?.error ?? {};

export const selectMembershipSearchUserError = (state) =>
  selectAccountMembershipState(state)?.error?.searchUser ?? null;

export const selectMembershipListError = (state) =>
  selectAccountMembershipState(state)?.error?.list ?? null;

export const selectMembershipCreateError = (state) =>
  selectAccountMembershipState(state)?.error?.create ?? null;

export const selectMembershipDetailsError = (state) =>
  selectAccountMembershipState(state)?.error?.details ?? null;

export const selectMembershipUpdateError = (state) =>
  selectAccountMembershipState(state)?.error?.update ?? null;

export const selectMembershipRevokeError = (state) =>
  selectAccountMembershipState(state)?.error?.revoke ?? null;
