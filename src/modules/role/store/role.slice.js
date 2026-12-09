import { createSlice } from "@reduxjs/toolkit";

import {
  createRole,
  fetchRoles,
  getRoleById,
  getRoleByCode,
  updateRole,
  deleteRole,
} from "./role.thunks.js";

// -----------------------------------------------------------------------------
// Initial State
// -----------------------------------------------------------------------------

const initialState = {
  roles: [],
  selectedRole: null,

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

const getRoleId = (role) => {
  const id = role?.id ?? role?._id ?? null;

  return id === null || id === undefined ? null : String(id);
};

const updateRoleInState = (state, updatedRole) => {
  if (!updatedRole) return;

  const updatedRoleId = getRoleId(updatedRole);

  if (!updatedRoleId) return;

  const index = state.roles.findIndex(
    (role) => getRoleId(role) === updatedRoleId,
  );

  if (index !== -1) {
    state.roles[index] = {
      ...state.roles[index],
      ...updatedRole,
    };
  }

  if (getRoleId(state.selectedRole) === updatedRoleId) {
    state.selectedRole = {
      ...state.selectedRole,
      ...updatedRole,
    };
  }
};

// -----------------------------------------------------------------------------
// Role Slice
// -----------------------------------------------------------------------------

const roleSlice = createSlice({
  name: "role",
  initialState,

  reducers: {
    clearRoleErrors: (state) => {
      Object.keys(state.error).forEach((key) => {
        state.error[key] = null;
      });
    },

    clearRoleError: (state, action) => {
      const key = action.payload;

      if (Object.hasOwn(state.error, key)) {
        state.error[key] = null;
      }
    },

    clearSelectedRole: (state) => {
      state.selectedRole = null;
    },

    resetRoleState: () => initialState,
  },

  extraReducers: (builder) => {
    builder

      // -----------------------------------------------------------------------
      // Create Role
      // -----------------------------------------------------------------------

      .addCase(createRole.pending, (state) => {
        state.loading.create = true;
        state.error.create = null;
      })
      .addCase(createRole.fulfilled, (state, action) => {
        state.loading.create = false;

        const role = getResponseData(action.payload);

        if (role) {
          state.roles.unshift(role);
          state.pagination.total += 1;
          state.selectedRole = role;
        }
      })
      .addCase(createRole.rejected, (state, action) => {
        state.loading.create = false;
        state.error.create = getErrorMessage(action.payload);
      })

      // -----------------------------------------------------------------------
      // Fetch All Roles
      // -----------------------------------------------------------------------

      .addCase(fetchRoles.pending, (state) => {
        state.loading.list = true;
        state.error.list = null;
      })
      .addCase(fetchRoles.fulfilled, (state, action) => {
        state.loading.list = false;

        state.roles = getResponseData(action.payload) || [];

        state.pagination = {
          ...state.pagination,
          ...(action.payload?.meta || {}),
        };
      })
      .addCase(fetchRoles.rejected, (state, action) => {
        state.loading.list = false;
        state.error.list = getErrorMessage(action.payload);
      })

      // -----------------------------------------------------------------------
      // Get Role By ID
      // -----------------------------------------------------------------------

      .addCase(getRoleById.pending, (state) => {
        state.loading.details = true;
        state.error.details = null;
      })
      .addCase(getRoleById.fulfilled, (state, action) => {
        state.loading.details = false;

        state.selectedRole = getResponseData(action.payload);
      })
      .addCase(getRoleById.rejected, (state, action) => {
        state.loading.details = false;
        state.error.details = getErrorMessage(action.payload);
      })

      // -----------------------------------------------------------------------
      // Get Role By Code
      // -----------------------------------------------------------------------

      .addCase(getRoleByCode.pending, (state) => {
        state.loading.details = true;
        state.error.details = null;
      })
      .addCase(getRoleByCode.fulfilled, (state, action) => {
        state.loading.details = false;

        state.selectedRole = getResponseData(action.payload);
      })
      .addCase(getRoleByCode.rejected, (state, action) => {
        state.loading.details = false;
        state.error.details = getErrorMessage(action.payload);
      })

      // -----------------------------------------------------------------------
      // Update Role
      // -----------------------------------------------------------------------

      .addCase(updateRole.pending, (state) => {
        state.loading.update = true;
        state.error.update = null;
      })
      .addCase(updateRole.fulfilled, (state, action) => {
        state.loading.update = false;

        const role = getResponseData(action.payload);

        if (role) {
          updateRoleInState(state, role);
        }
      })
      .addCase(updateRole.rejected, (state, action) => {
        state.loading.update = false;
        state.error.update = getErrorMessage(action.payload);
      })

      // -----------------------------------------------------------------------
      // Delete Role
      // -----------------------------------------------------------------------

      .addCase(deleteRole.pending, (state) => {
        state.loading.delete = true;
        state.error.delete = null;
      })
      .addCase(deleteRole.fulfilled, (state, action) => {
        state.loading.delete = false;

        const deletedRole = getResponseData(action.payload);
        const deletedRoleId = getRoleId(deletedRole);

        if (deletedRoleId) {
          state.roles = state.roles.filter(
            (role) => getRoleId(role) !== deletedRoleId,
          );

          if (getRoleId(state.selectedRole) === deletedRoleId) {
            state.selectedRole = null;
          }

          state.pagination.total = Math.max(0, state.pagination.total - 1);
        }
      })
      .addCase(deleteRole.rejected, (state, action) => {
        state.loading.delete = false;
        state.error.delete = getErrorMessage(action.payload);
      });
  },
});

// -----------------------------------------------------------------------------
// Actions & Reducer
// -----------------------------------------------------------------------------

export const {
  clearRoleErrors,
  clearRoleError,
  clearSelectedRole,
  resetRoleState,
} = roleSlice.actions;

export default roleSlice.reducer;
