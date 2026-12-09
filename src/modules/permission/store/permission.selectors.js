const selectPermissionState = (state) => state.permission;

// -----------------------------------------------------------------------------
// Permission Data
// -----------------------------------------------------------------------------

export const selectPermissions = (state) =>
  selectPermissionState(state)?.permissions ?? [];

export const selectSelectedPermission = (state) =>
  selectPermissionState(state)?.selectedPermission ?? null;

// -----------------------------------------------------------------------------
// Pagination
// -----------------------------------------------------------------------------

export const selectPermissionPagination = (state) =>
  selectPermissionState(state)?.pagination ?? null;

// -----------------------------------------------------------------------------
// Loading
// -----------------------------------------------------------------------------

export const selectPermissionLoading = (state) =>
  selectPermissionState(state)?.loading ?? {};

export const selectPermissionListLoading = (state) =>
  selectPermissionState(state)?.loading?.list ?? false;

export const selectPermissionCreateLoading = (state) =>
  selectPermissionState(state)?.loading?.create ?? false;

export const selectPermissionDetailsLoading = (state) =>
  selectPermissionState(state)?.loading?.details ?? false;

export const selectPermissionUpdateLoading = (state) =>
  selectPermissionState(state)?.loading?.update ?? false;

export const selectPermissionDeleteLoading = (state) =>
  selectPermissionState(state)?.loading?.delete ?? false;

// -----------------------------------------------------------------------------
// Errors
// -----------------------------------------------------------------------------

export const selectPermissionError = (state) =>
  selectPermissionState(state)?.error ?? {};

export const selectPermissionListError = (state) =>
  selectPermissionState(state)?.error?.list ?? null;

export const selectPermissionCreateError = (state) =>
  selectPermissionState(state)?.error?.create ?? null;

export const selectPermissionDetailsError = (state) =>
  selectPermissionState(state)?.error?.details ?? null;

export const selectPermissionUpdateError = (state) =>
  selectPermissionState(state)?.error?.update ?? null;

export const selectPermissionDeleteError = (state) =>
  selectPermissionState(state)?.error?.delete ?? null;
