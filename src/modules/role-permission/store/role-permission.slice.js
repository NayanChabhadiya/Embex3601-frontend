import { createSlice } from "@reduxjs/toolkit";

import {
  fetchAvailablePermissions,
  assignPermission,
  fetchRolePermissions,
  updateRolePermission,
  removePermission,
} from "./role-permission.thunks.js";

// -----------------------------------------------------------------------------
// Initial State
// -----------------------------------------------------------------------------

const initialState = {
  availablePermissions: [],

  rolePermissions: [],
  selectedRolePermission: null,

  pagination: {
    page: 1,
    limit: 10,
    total: 0,
    totalPages: 0,
    hasNextPage: false,
    hasPreviousPage: false,
  },

  availablePermissionsPagination: {
    page: 1,
    limit: 10,
    total: 0,
    totalPages: 0,
    hasNextPage: false,
    hasPreviousPage: false,
  },

  loading: {
    available: false,
    list: false,
    assign: false,
    update: false,
    remove: false,
  },

  error: {
    available: null,
    list: null,
    assign: null,
    update: null,
    remove: null,
  },
};

// -----------------------------------------------------------------------------
// Helpers
// -----------------------------------------------------------------------------

const getErrorMessage = (error) =>
  error?.message || "Something went wrong. Please try again.";

const getResponseData = (payload) => payload?.data ?? null;

const getMappingId = (mapping) => {
  const id = mapping?.id ?? mapping?._id ?? null;

  return id === null || id === undefined ? null : String(id);
};

const getPagination = (payload, currentPagination) => ({
  ...currentPagination,
  ...(payload?.pagination || payload?.meta || {}),
});

// -----------------------------------------------------------------------------
// Update Mapping In State
// -----------------------------------------------------------------------------

const updateMappingInState = (state, updatedMapping) => {
  if (!updatedMapping) return;

  const updatedMappingId = getMappingId(updatedMapping);

  if (!updatedMappingId) return;

  const index = state.rolePermissions.findIndex(
    (mapping) => getMappingId(mapping) === updatedMappingId,
  );

  if (index !== -1) {
    state.rolePermissions[index] = {
      ...state.rolePermissions[index],
      ...updatedMapping,
    };
  }

  if (getMappingId(state.selectedRolePermission) === updatedMappingId) {
    state.selectedRolePermission = {
      ...state.selectedRolePermission,
      ...updatedMapping,
    };
  }
};

// -----------------------------------------------------------------------------
// Role Permission Slice
// -----------------------------------------------------------------------------

const rolePermissionSlice = createSlice({
  name: "rolePermission",
  initialState,

  reducers: {
    clearRolePermissionErrors: (state) => {
      Object.keys(state.error).forEach((key) => {
        state.error[key] = null;
      });
    },

    clearRolePermissionError: (state, action) => {
      const key = action.payload;

      if (Object.hasOwn(state.error, key)) {
        state.error[key] = null;
      }
    },

    clearSelectedRolePermission: (state) => {
      state.selectedRolePermission = null;
    },

    resetRolePermissionState: () => initialState,
  },

  extraReducers: (builder) => {
    builder

      // -----------------------------------------------------------------------
      // Fetch Available Permissions
      // -----------------------------------------------------------------------

      .addCase(fetchAvailablePermissions.pending, (state) => {
        state.loading.available = true;
        state.error.available = null;
      })
      .addCase(fetchAvailablePermissions.fulfilled, (state, action) => {
        state.loading.available = false;

        state.availablePermissions = getResponseData(action.payload) || [];

        state.availablePermissionsPagination = getPagination(
          action.payload,
          state.availablePermissionsPagination,
        );
      })
      .addCase(fetchAvailablePermissions.rejected, (state, action) => {
        state.loading.available = false;
        state.error.available = getErrorMessage(action.payload);
      })

      // -----------------------------------------------------------------------
      // Assign Permission
      // -----------------------------------------------------------------------

      .addCase(assignPermission.pending, (state) => {
        state.loading.assign = true;
        state.error.assign = null;
      })
      .addCase(assignPermission.fulfilled, (state, action) => {
        state.loading.assign = false;

        const mapping = getResponseData(action.payload);

        if (mapping) {
          const mappingId = getMappingId(mapping);

          const alreadyExists = state.rolePermissions.some(
            (item) => getMappingId(item) === mappingId,
          );

          if (!alreadyExists) {
            state.rolePermissions.unshift(mapping);
            state.pagination.total += 1;
          }

          state.selectedRolePermission = mapping;
        }
      })
      .addCase(assignPermission.rejected, (state, action) => {
        state.loading.assign = false;
        state.error.assign = getErrorMessage(action.payload);
      })

      // -----------------------------------------------------------------------
      // Fetch Role Permissions
      // -----------------------------------------------------------------------

      .addCase(fetchRolePermissions.pending, (state) => {
        state.loading.list = true;
        state.error.list = null;
      })
      .addCase(fetchRolePermissions.fulfilled, (state, action) => {
        state.loading.list = false;

        state.rolePermissions = getResponseData(action.payload) || [];

        state.pagination = getPagination(action.payload, state.pagination);
      })
      .addCase(fetchRolePermissions.rejected, (state, action) => {
        state.loading.list = false;
        state.error.list = getErrorMessage(action.payload);
      })

      // -----------------------------------------------------------------------
      // Update Role Permission
      // -----------------------------------------------------------------------

      .addCase(updateRolePermission.pending, (state) => {
        state.loading.update = true;
        state.error.update = null;
      })
      .addCase(updateRolePermission.fulfilled, (state, action) => {
        state.loading.update = false;

        const mapping = getResponseData(action.payload);

        if (mapping) {
          updateMappingInState(state, mapping);
        }
      })
      .addCase(updateRolePermission.rejected, (state, action) => {
        state.loading.update = false;
        state.error.update = getErrorMessage(action.payload);
      })

      // -----------------------------------------------------------------------
      // Remove Permission
      // -----------------------------------------------------------------------

      .addCase(removePermission.pending, (state) => {
        state.loading.remove = true;
        state.error.remove = null;
      })
      .addCase(removePermission.fulfilled, (state, action) => {
        state.loading.remove = false;

        const deletedMapping = getResponseData(action.payload);
        const deletedMappingId = getMappingId(deletedMapping);

        if (deletedMappingId) {
          state.rolePermissions = state.rolePermissions.filter(
            (mapping) => getMappingId(mapping) !== deletedMappingId,
          );

          if (getMappingId(state.selectedRolePermission) === deletedMappingId) {
            state.selectedRolePermission = null;
          }

          state.pagination.total = Math.max(0, state.pagination.total - 1);
        }
      })
      .addCase(removePermission.rejected, (state, action) => {
        state.loading.remove = false;
        state.error.remove = getErrorMessage(action.payload);
      });
  },
});

// -----------------------------------------------------------------------------
// Actions & Reducer
// -----------------------------------------------------------------------------

export const {
  clearRolePermissionErrors,
  clearRolePermissionError,
  clearSelectedRolePermission,
  resetRolePermissionState,
} = rolePermissionSlice.actions;

export default rolePermissionSlice.reducer;
