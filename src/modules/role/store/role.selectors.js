const selectRoleState = (state) => state.role;

// -----------------------------------------------------------------------------
// Role Data
// -----------------------------------------------------------------------------

export const selectRoles = (state) => selectRoleState(state)?.roles ?? [];

export const selectSelectedRole = (state) =>
  selectRoleState(state)?.selectedRole ?? null;

// -----------------------------------------------------------------------------
// Pagination
// -----------------------------------------------------------------------------

export const selectRolePagination = (state) =>
  selectRoleState(state)?.pagination ?? null;

// -----------------------------------------------------------------------------
// Loading
// -----------------------------------------------------------------------------

export const selectRoleLoading = (state) =>
  selectRoleState(state)?.loading ?? {};

export const selectRoleListLoading = (state) =>
  selectRoleState(state)?.loading?.list ?? false;

export const selectRoleCreateLoading = (state) =>
  selectRoleState(state)?.loading?.create ?? false;

export const selectRoleDetailsLoading = (state) =>
  selectRoleState(state)?.loading?.details ?? false;

export const selectRoleUpdateLoading = (state) =>
  selectRoleState(state)?.loading?.update ?? false;

export const selectRoleDeleteLoading = (state) =>
  selectRoleState(state)?.loading?.delete ?? false;

// -----------------------------------------------------------------------------
// Errors
// -----------------------------------------------------------------------------

export const selectRoleError = (state) => selectRoleState(state)?.error ?? {};

export const selectRoleListError = (state) =>
  selectRoleState(state)?.error?.list ?? null;

export const selectRoleCreateError = (state) =>
  selectRoleState(state)?.error?.create ?? null;

export const selectRoleDetailsError = (state) =>
  selectRoleState(state)?.error?.details ?? null;

export const selectRoleUpdateError = (state) =>
  selectRoleState(state)?.error?.update ?? null;

export const selectRoleDeleteError = (state) =>
  selectRoleState(state)?.error?.delete ?? null;
