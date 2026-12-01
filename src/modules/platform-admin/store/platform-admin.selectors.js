const selectPlatformAdminState = (state) => state.platformAdmin;

// -----------------------------------------------------------------------------
// Platform Admin Profile
// -----------------------------------------------------------------------------

export const selectPlatformAdminProfile = (state) =>
  selectPlatformAdminState(state).profile;

// -----------------------------------------------------------------------------
// Profile Loading
// -----------------------------------------------------------------------------

export const selectPlatformAdminLoading = (state) =>
  selectPlatformAdminState(state).loading;

// -----------------------------------------------------------------------------
// Profile Error
// -----------------------------------------------------------------------------

export const selectPlatformAdminError = (state) =>
  selectPlatformAdminState(state).error;

// -----------------------------------------------------------------------------
// Profile Helpers
// -----------------------------------------------------------------------------

export const selectHasPlatformAdminProfile = (state) =>
  Boolean(selectPlatformAdminProfile(state));

export const selectHasPlatformAdminError = (state) =>
  Boolean(selectPlatformAdminError(state));

// -----------------------------------------------------------------------------
// Default Export
// -----------------------------------------------------------------------------

const platformAdminSelectors = Object.freeze({
  selectPlatformAdminProfile,
  selectPlatformAdminLoading,
  selectPlatformAdminError,
  selectHasPlatformAdminProfile,
  selectHasPlatformAdminError,
});

export default platformAdminSelectors;
