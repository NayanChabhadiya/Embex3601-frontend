// -----------------------------------------------------------------------------
// Account Selectors
// -----------------------------------------------------------------------------

export const selectAccountState = (state) => state.account;

export const selectAccounts = (state) => state.account?.accounts || [];

export const selectCurrentAccount = (state) =>
  state.account?.currentAccount || null;

export const selectAccountLoading = (state) => state.account?.loading || false;

export const selectAccountSubmitting = (state) =>
  state.account?.submitting || false;

export const selectAccountError = (state) => state.account?.error || null;

export const selectHasAccounts = (state) =>
  (state.account?.accounts?.length || 0) > 0;
