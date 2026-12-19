const selectRolePermissionState = (state) => state.rolePermission;

// -----------------------------------------------------------------------------
// Available Permissions
// -----------------------------------------------------------------------------

export const selectAvailablePermissions = (state) =>
  selectRolePermissionState(state)?.availablePermissions ?? [];

export const selectAvailablePermissionsPagination = (state) =>
  selectRolePermissionState(state)?.availablePermissionsPagination ?? null;

export const selectAvailablePermissionsLoading = (state) =>
  selectRolePermissionState(state)?.loading?.available ?? false;

export const selectAvailablePermissionsError = (state) =>
  selectRolePermissionState(state)?.error?.available ?? null;

// -----------------------------------------------------------------------------
// Role Permission Data
// -----------------------------------------------------------------------------

export const selectRolePermissions = (state) =>
  selectRolePermissionState(state)?.rolePermissions ?? [];

export const selectSelectedRolePermission = (state) =>
  selectRolePermissionState(state)?.selectedRolePermission ?? null;

// -----------------------------------------------------------------------------
// Pagination
// -----------------------------------------------------------------------------

export const selectRolePermissionPagination = (state) =>
  selectRolePermissionState(state)?.pagination ?? null;

// -----------------------------------------------------------------------------
// Loading
// -----------------------------------------------------------------------------

export const selectRolePermissionLoading = (state) =>
  selectRolePermissionState(state)?.loading ?? {};

export const selectRolePermissionListLoading = (state) =>
  selectRolePermissionState(state)?.loading?.list ?? false;

export const selectRolePermissionAssignLoading = (state) =>
  selectRolePermissionState(state)?.loading?.assign ?? false;

export const selectRolePermissionUpdateLoading = (state) =>
  selectRolePermissionState(state)?.loading?.update ?? false;

export const selectRolePermissionRemoveLoading = (state) =>
  selectRolePermissionState(state)?.loading?.remove ?? false;

// -----------------------------------------------------------------------------
// Errors
// -----------------------------------------------------------------------------

export const selectRolePermissionError = (state) =>
  selectRolePermissionState(state)?.error ?? {};

export const selectRolePermissionListError = (state) =>
  selectRolePermissionState(state)?.error?.list ?? null;

export const selectRolePermissionAssignError = (state) =>
  selectRolePermissionState(state)?.error?.assign ?? null;

export const selectRolePermissionUpdateError = (state) =>
  selectRolePermissionState(state)?.error?.update ?? null;

export const selectRolePermissionRemoveError = (state) =>
  selectRolePermissionState(state)?.error?.remove ?? null;
