import { createAsyncThunk } from "@reduxjs/toolkit";

import roleService from "../services/role.service.js";

// -----------------------------------------------------------------------------
// Create Role
// -----------------------------------------------------------------------------

export const createRole = createAsyncThunk(
  "role/createRole",
  async ({ accountId, payload }, { rejectWithValue }) => {
    try {
      return await roleService.createRole(accountId, payload);
    } catch (error) {
      return rejectWithValue(
        error.response?.data || {
          message: "Failed to create role.",
        },
      );
    }
  },
);

// -----------------------------------------------------------------------------
// Fetch All Roles
// -----------------------------------------------------------------------------

export const fetchRoles = createAsyncThunk(
  "role/fetchRoles",
  async ({ accountId, params = {} }, { rejectWithValue }) => {
    try {
      return await roleService.getRoles(accountId, params);
    } catch (error) {
      return rejectWithValue(
        error.response?.data || {
          message: "Failed to fetch roles.",
        },
      );
    }
  },
);

// -----------------------------------------------------------------------------
// Get Role By ID
// -----------------------------------------------------------------------------

export const getRoleById = createAsyncThunk(
  "role/getRoleById",
  async ({ accountId, roleId }, { rejectWithValue }) => {
    try {
      return await roleService.getRoleById(accountId, roleId);
    } catch (error) {
      return rejectWithValue(
        error.response?.data || {
          message: "Failed to fetch role.",
        },
      );
    }
  },
);

// -----------------------------------------------------------------------------
// Get Role By Code
// -----------------------------------------------------------------------------

export const getRoleByCode = createAsyncThunk(
  "role/getRoleByCode",
  async ({ accountId, code }, { rejectWithValue }) => {
    try {
      return await roleService.getRoleByCode(accountId, code);
    } catch (error) {
      return rejectWithValue(
        error.response?.data || {
          message: "Failed to fetch role by code.",
        },
      );
    }
  },
);

// -----------------------------------------------------------------------------
// Update Role
// -----------------------------------------------------------------------------

export const updateRole = createAsyncThunk(
  "role/updateRole",
  async ({ accountId, roleId, payload }, { rejectWithValue }) => {
    try {
      return await roleService.updateRole(accountId, roleId, payload);
    } catch (error) {
      return rejectWithValue(
        error.response?.data || {
          message: "Failed to update role.",
        },
      );
    }
  },
);

// -----------------------------------------------------------------------------
// Delete Role
// -----------------------------------------------------------------------------

export const deleteRole = createAsyncThunk(
  "role/deleteRole",
  async ({ accountId, roleId }, { rejectWithValue }) => {
    try {
      return await roleService.deleteRole(accountId, roleId);
    } catch (error) {
      return rejectWithValue(
        error.response?.data || {
          message: "Failed to delete role.",
        },
      );
    }
  },
);
