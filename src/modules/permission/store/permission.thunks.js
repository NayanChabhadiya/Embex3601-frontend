import { createAsyncThunk } from "@reduxjs/toolkit";

import permissionService from "../services/permission.service.js";

// -----------------------------------------------------------------------------
// Create Permission
// -----------------------------------------------------------------------------

export const createPermission = createAsyncThunk(
  "permission/createPermission",
  async (payload, { rejectWithValue }) => {
    try {
      return await permissionService.createPermission(payload);
    } catch (error) {
      return rejectWithValue(
        error.response?.data || {
          message: "Failed to create permission.",
        },
      );
    }
  },
);

// -----------------------------------------------------------------------------
// Fetch All Permissions
// -----------------------------------------------------------------------------

export const fetchPermissions = createAsyncThunk(
  "permission/fetchPermissions",
  async (params = {}, { rejectWithValue }) => {
    try {
      return await permissionService.getPermissions(params);
    } catch (error) {
      return rejectWithValue(
        error.response?.data || {
          message: "Failed to fetch permissions.",
        },
      );
    }
  },
);

// -----------------------------------------------------------------------------
// Get Permission By ID
// -----------------------------------------------------------------------------

export const getPermissionById = createAsyncThunk(
  "permission/getPermissionById",
  async (permissionId, { rejectWithValue }) => {
    try {
      return await permissionService.getPermissionById(permissionId);
    } catch (error) {
      return rejectWithValue(
        error.response?.data || {
          message: "Failed to fetch permission.",
        },
      );
    }
  },
);

// -----------------------------------------------------------------------------
// Get Permission By Code
// -----------------------------------------------------------------------------

export const getPermissionByCode = createAsyncThunk(
  "permission/getPermissionByCode",
  async (code, { rejectWithValue }) => {
    try {
      return await permissionService.getPermissionByCode(code);
    } catch (error) {
      return rejectWithValue(
        error.response?.data || {
          message: "Failed to fetch permission by code.",
        },
      );
    }
  },
);

// -----------------------------------------------------------------------------
// Update Permission
// -----------------------------------------------------------------------------

export const updatePermission = createAsyncThunk(
  "permission/updatePermission",
  async ({ permissionId, payload }, { rejectWithValue }) => {
    try {
      return await permissionService.updatePermission(permissionId, payload);
    } catch (error) {
      return rejectWithValue(
        error.response?.data || {
          message: "Failed to update permission.",
        },
      );
    }
  },
);

// -----------------------------------------------------------------------------
// Delete Permission
// -----------------------------------------------------------------------------

export const deletePermission = createAsyncThunk(
  "permission/deletePermission",
  async (permissionId, { rejectWithValue }) => {
    try {
      return await permissionService.deletePermission(permissionId);
    } catch (error) {
      return rejectWithValue(
        error.response?.data || {
          message: "Failed to delete permission.",
        },
      );
    }
  },
);
