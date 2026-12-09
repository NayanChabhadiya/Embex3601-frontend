import { createSlice } from "@reduxjs/toolkit";

import {
  createPermission,
  fetchPermissions,
  getPermissionById,
  getPermissionByCode,
  updatePermission,
  deletePermission,
} from "./permission.thunks.js";

// -----------------------------------------------------------------------------
// Initial State
// -----------------------------------------------------------------------------

const initialState = {
  permissions: [],
  selectedPermission: null,

  pagination: {
    page: 1,
    limit: 10,
    total: 0,
    totalPages: 0,
    hasNextPage: false,
    hasPreviousPage: false,
  },

  loading: {
    list: false,
    create: false,
    details: false,
    update: false,
    delete: false,
  },

  error: {
    list: null,
    create: null,
    details: null,
    update: null,
    delete: null,
  },
};

// -----------------------------------------------------------------------------
// Helpers
// -----------------------------------------------------------------------------

const getErrorMessage = (error) =>
  error?.message || "Something went wrong. Please try again.";

const getResponseData = (payload) => payload?.data ?? null;

const getPermissionId = (permission) => {
  const id = permission?.id ?? permission?._id ?? null;

  return id === null || id === undefined ? null : String(id);
};

const updatePermissionInState = (state, updatedPermission) => {
  if (!updatedPermission) return;

  const updatedPermissionId = getPermissionId(updatedPermission);

  if (!updatedPermissionId) return;

  const index = state.permissions.findIndex(
    (permission) => getPermissionId(permission) === updatedPermissionId,
  );

  if (index !== -1) {
    state.permissions[index] = {
      ...state.permissions[index],
      ...updatedPermission,
    };
  }

  if (getPermissionId(state.selectedPermission) === updatedPermissionId) {
    state.selectedPermission = {
      ...state.selectedPermission,
      ...updatedPermission,
    };
  }
};

// -----------------------------------------------------------------------------
// Permission Slice
// -----------------------------------------------------------------------------

const permissionSlice = createSlice({
  name: "permission",
  initialState,

  reducers: {
    clearPermissionErrors: (state) => {
      Object.keys(state.error).forEach((key) => {
        state.error[key] = null;
      });
    },

    clearPermissionError: (state, action) => {
      const key = action.payload;

      if (Object.hasOwn(state.error, key)) {
        state.error[key] = null;
      }
    },

    clearSelectedPermission: (state) => {
      state.selectedPermission = null;
    },

    resetPermissionState: () => initialState,
  },

  extraReducers: (builder) => {
    builder

      // -----------------------------------------------------------------------
      // Create Permission
      // -----------------------------------------------------------------------

      .addCase(createPermission.pending, (state) => {
        state.loading.create = true;
        state.error.create = null;
      })
      .addCase(createPermission.fulfilled, (state, action) => {
        state.loading.create = false;

        const permission = getResponseData(action.payload);

        if (permission) {
          state.permissions.unshift(permission);
          state.pagination.total += 1;
          state.selectedPermission = permission;
        }
      })
      .addCase(createPermission.rejected, (state, action) => {
        state.loading.create = false;
        state.error.create = getErrorMessage(action.payload);
      })

      // -----------------------------------------------------------------------
      // Fetch All Permissions
      // -----------------------------------------------------------------------

      .addCase(fetchPermissions.pending, (state) => {
        state.loading.list = true;
        state.error.list = null;
      })
      .addCase(fetchPermissions.fulfilled, (state, action) => {
        state.loading.list = false;

        state.permissions = getResponseData(action.payload) || [];

        state.pagination = {
          ...state.pagination,
          ...(action.payload?.meta || {}),
        };
      })
      .addCase(fetchPermissions.rejected, (state, action) => {
        state.loading.list = false;
        state.error.list = getErrorMessage(action.payload);
      })

      // -----------------------------------------------------------------------
      // Get Permission By ID
      // -----------------------------------------------------------------------

      .addCase(getPermissionById.pending, (state) => {
        state.loading.details = true;
        state.error.details = null;
      })
      .addCase(getPermissionById.fulfilled, (state, action) => {
        state.loading.details = false;

        state.selectedPermission = getResponseData(action.payload);
      })
      .addCase(getPermissionById.rejected, (state, action) => {
        state.loading.details = false;
        state.error.details = getErrorMessage(action.payload);
      })

      // -----------------------------------------------------------------------
      // Get Permission By Code
      // -----------------------------------------------------------------------

      .addCase(getPermissionByCode.pending, (state) => {
        state.loading.details = true;
        state.error.details = null;
      })
      .addCase(getPermissionByCode.fulfilled, (state, action) => {
        state.loading.details = false;

        state.selectedPermission = getResponseData(action.payload);
      })
      .addCase(getPermissionByCode.rejected, (state, action) => {
        state.loading.details = false;
        state.error.details = getErrorMessage(action.payload);
      })

      // -----------------------------------------------------------------------
      // Update Permission
      // -----------------------------------------------------------------------

      .addCase(updatePermission.pending, (state) => {
        state.loading.update = true;
        state.error.update = null;
      })
      .addCase(updatePermission.fulfilled, (state, action) => {
        state.loading.update = false;

        const permission = getResponseData(action.payload);

        if (permission) {
          updatePermissionInState(state, permission);
        }
      })
      .addCase(updatePermission.rejected, (state, action) => {
        state.loading.update = false;
        state.error.update = getErrorMessage(action.payload);
      })

      // -----------------------------------------------------------------------
      // Delete Permission
      // -----------------------------------------------------------------------

      .addCase(deletePermission.pending, (state) => {
        state.loading.delete = true;
        state.error.delete = null;
      })
      .addCase(deletePermission.fulfilled, (state, action) => {
        state.loading.delete = false;

        const deletedPermission = getResponseData(action.payload);
        const deletedPermissionId = getPermissionId(deletedPermission);

        if (deletedPermissionId) {
          state.permissions = state.permissions.filter(
            (permission) => getPermissionId(permission) !== deletedPermissionId,
          );

          if (
            getPermissionId(state.selectedPermission) === deletedPermissionId
          ) {
            state.selectedPermission = null;
          }

          state.pagination.total = Math.max(0, state.pagination.total - 1);
        }
      })
      .addCase(deletePermission.rejected, (state, action) => {
        state.loading.delete = false;
        state.error.delete = getErrorMessage(action.payload);
      });
  },
});

// -----------------------------------------------------------------------------
// Actions & Reducer
// -----------------------------------------------------------------------------

export const {
  clearPermissionErrors,
  clearPermissionError,
  clearSelectedPermission,
  resetPermissionState,
} = permissionSlice.actions;

export default permissionSlice.reducer;
