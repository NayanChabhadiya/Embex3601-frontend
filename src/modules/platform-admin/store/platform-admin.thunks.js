import { createAsyncThunk } from "@reduxjs/toolkit";

import platformAdminService from "../services/platform-admin.service.js";

// -----------------------------------------------------------------------------
// Get Platform Admin Profile
// -----------------------------------------------------------------------------

export const getPlatformAdminProfile = createAsyncThunk(
  "platformAdmin/getProfile",
  async (_, { rejectWithValue }) => {
    try {
      return await platformAdminService.getProfile();
    } catch (error) {
      return rejectWithValue(
        error?.response?.data ||
          error?.message ||
          "Failed to fetch Platform Admin profile.",
      );
    }
  },
);

// -----------------------------------------------------------------------------
// Get Platform Admin Accounts
// -----------------------------------------------------------------------------

export const getPlatformAdminAccounts = createAsyncThunk(
  "platformAdmin/getAccounts",
  async (params = {}, { rejectWithValue }) => {
    try {
      return await platformAdminService.getAccounts(params);
    } catch (error) {
      return rejectWithValue(
        error?.response?.data || error?.message || "Failed to fetch Accounts.",
      );
    }
  },
);
