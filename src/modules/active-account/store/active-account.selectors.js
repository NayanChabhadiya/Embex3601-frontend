export const selectActiveAccountState = (state) => state.activeAccount;

export const selectAccessibleAccounts = (state) =>
  state.activeAccount?.accounts ?? [];

export const selectTotalAccessibleAccounts = (state) =>
  state.activeAccount?.totalAccounts ?? 0;

export const selectActiveAccount = (state) =>
  state.activeAccount?.activeAccount ?? null;

export const selectActiveAccountId = (state) =>
  state.activeAccount?.activeAccountId ?? null;

export const selectActiveAccountSelectionStatus = (state) =>
  state.activeAccount?.selectionStatus ?? "NONE";

export const selectActiveAccountStatus = (state) =>
  state.activeAccount?.status ?? "IDLE";

export const selectIsActiveAccountLoading = (state) =>
  state.activeAccount?.loading ?? false;

export const selectActiveAccountError = (state) =>
  state.activeAccount?.error ?? null;

export const selectHasActiveAccount = (state) =>
  Boolean(state.activeAccount?.activeAccountId);

export const selectRequiresActiveAccountSelection = (state) =>
  state.activeAccount?.selectionStatus === "REQUIRED";

export const selectHasAccessibleAccounts = (state) =>
  (state.activeAccount?.accounts?.length ?? 0) > 0;
