import { createAsyncThunk } from "@reduxjs/toolkit";

import rolePermissionService from "../services/role-permission.service.js";

// -----------------------------------------------------------------------------
// Fetch Available Permissions For Account
// -----------------------------------------------------------------------------

export const fetchAvailablePermissions = createAsyncThunk(
  "rolePermission/fetchAvailablePermissions",
  async ({ accountId, params = {} }, { rejectWithValue }) => {
    try {
      return await rolePermissionService.getAvailablePermissions(
        accountId,
        params,
      );
    } catch (error) {
      return rejectWithValue(
        error.response?.data || {
          message: "Failed to fetch available permissions.",
        },
      );
    }
  },
);

// -----------------------------------------------------------------------------
// Assign Permission To Role
// -----------------------------------------------------------------------------

export const assignPermission = createAsyncThunk(
  "rolePermission/assignPermission",
  async ({ accountId, roleId, permissionId }, { rejectWithValue }) => {
    try {
      return await rolePermissionService.assignPermission(
        accountId,
        roleId,
        permissionId,
      );
    } catch (error) {
      return rejectWithValue(
        error.response?.data || {
          message: "Failed to assign permission to role.",
        },
      );
    }
  },
);

// -----------------------------------------------------------------------------
// Fetch Role Permissions
// -----------------------------------------------------------------------------

export const fetchRolePermissions = createAsyncThunk(
  "rolePermission/fetchRolePermissions",
  async ({ accountId, roleId, params = {} }, { rejectWithValue }) => {
    try {
      return await rolePermissionService.getRolePermissions(
        accountId,
        roleId,
        params,
      );
    } catch (error) {
      return rejectWithValue(
        error.response?.data || {
          message: "Failed to fetch role permissions.",
        },
      );
    }
  },
);

// -----------------------------------------------------------------------------
// Update Role Permission
// -----------------------------------------------------------------------------

export const updateRolePermission = createAsyncThunk(
  "rolePermission/updateRolePermission",
  async ({ accountId, mappingId, payload }, { rejectWithValue }) => {
    try {
      return await rolePermissionService.updateRolePermission(
        accountId,
        mappingId,
        payload,
      );
    } catch (error) {
      return rejectWithValue(
        error.response?.data || {
          message: "Failed to update role permission.",
        },
      );
    }
  },
);

// -----------------------------------------------------------------------------
// Remove Permission From Role
// -----------------------------------------------------------------------------

export const removePermission = createAsyncThunk(
  "rolePermission/removePermission",
  async ({ accountId, mappingId }, { rejectWithValue }) => {
    try {
      return await rolePermissionService.removePermission(accountId, mappingId);
    } catch (error) {
      return rejectWithValue(
        error.response?.data || {
          message: "Failed to remove permission from role.",
        },
      );
    }
  },
);
