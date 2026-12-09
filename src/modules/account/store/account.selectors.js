const selectAccountState = (state) => state.account;

// -----------------------------------------------------------------------------
// Account Data
// -----------------------------------------------------------------------------

export const selectAccounts = (state) =>
  selectAccountState(state)?.accounts ?? [];

export const selectSelectedAccount = (state) =>
  selectAccountState(state)?.selectedAccount ?? null;

// -----------------------------------------------------------------------------
// Pagination
// -----------------------------------------------------------------------------

export const selectAccountPagination = (state) =>
  selectAccountState(state)?.pagination ?? null;

// -----------------------------------------------------------------------------
// Loading
// -----------------------------------------------------------------------------

export const selectAccountLoading = (state) =>
  selectAccountState(state)?.loading ?? {};

export const selectAccountListLoading = (state) =>
  selectAccountState(state)?.loading?.list ?? false;

export const selectAccountCreateLoading = (state) =>
  selectAccountState(state)?.loading?.create ?? false;

export const selectAccountDetailsLoading = (state) =>
  selectAccountState(state)?.loading?.details ?? false;

export const selectAccountUpdateLoading = (state) =>
  selectAccountState(state)?.loading?.update ?? false;

// -----------------------------------------------------------------------------
// Errors
// -----------------------------------------------------------------------------

export const selectAccountError = (state) =>
  selectAccountState(state)?.error ?? {};

export const selectAccountListError = (state) =>
  selectAccountState(state)?.error?.list ?? null;

export const selectAccountCreateError = (state) =>
  selectAccountState(state)?.error?.create ?? null;

export const selectAccountDetailsError = (state) =>
  selectAccountState(state)?.error?.details ?? null;

export const selectAccountUpdateError = (state) =>
  selectAccountState(state)?.error?.update ?? null;
