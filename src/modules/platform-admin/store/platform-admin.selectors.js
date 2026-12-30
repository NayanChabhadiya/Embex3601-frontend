const selectPlatformAdminState = (state) => state.platformAdmin;

// -----------------------------------------------------------------------------
// Platform Admin Profile
// -----------------------------------------------------------------------------

export const selectPlatformAdminProfile = (state) =>
  selectPlatformAdminState(state).profile;

export const selectPlatformAdminLoading = (state) =>
  selectPlatformAdminState(state).loading;

export const selectPlatformAdminError = (state) =>
  selectPlatformAdminState(state).error;

export const selectHasPlatformAdminProfile = (state) =>
  Boolean(selectPlatformAdminProfile(state));

export const selectHasPlatformAdminError = (state) =>
  Boolean(selectPlatformAdminError(state));

// -----------------------------------------------------------------------------
// Platform Admin Accounts
// -----------------------------------------------------------------------------

export const selectPlatformAdminAccounts = (state) =>
  selectPlatformAdminState(state).accounts;

export const selectPlatformAdminAccountsPagination = (state) =>
  selectPlatformAdminState(state).accountsPagination;

export const selectPlatformAdminAccountsLoading = (state) =>
  selectPlatformAdminState(state).accountsLoading;

export const selectPlatformAdminAccountsError = (state) =>
  selectPlatformAdminState(state).accountsError;

export const selectHasPlatformAdminAccounts = (state) =>
  selectPlatformAdminAccounts(state).length > 0;

export const selectHasPlatformAdminAccountsError = (state) =>
  Boolean(selectPlatformAdminAccountsError(state));

// -----------------------------------------------------------------------------
// Default Export
// -----------------------------------------------------------------------------

const platformAdminSelectors = Object.freeze({
  selectPlatformAdminProfile,
  selectPlatformAdminLoading,
  selectPlatformAdminError,
  selectHasPlatformAdminProfile,
  selectHasPlatformAdminError,

  selectPlatformAdminAccounts,
  selectPlatformAdminAccountsPagination,
  selectPlatformAdminAccountsLoading,
  selectPlatformAdminAccountsError,
  selectHasPlatformAdminAccounts,
  selectHasPlatformAdminAccountsError,
});

export default platformAdminSelectors;
