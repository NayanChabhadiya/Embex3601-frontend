import { createSlice } from "@reduxjs/toolkit";

import {
  getPlatformAdminProfile,
  getPlatformAdminAccounts,
} from "./platform-admin.thunks.js";

// -----------------------------------------------------------------------------
// Initial State
// -----------------------------------------------------------------------------

const initialState = {
  profile: null,

  accounts: [],
  accountsPagination: {
    page: 1,
    limit: 20,
    total: 0,
    totalPages: 0,
    hasNextPage: false,
    hasPreviousPage: false,
  },

  loading: false,
  accountsLoading: false,

  error: null,
  accountsError: null,
};

// -----------------------------------------------------------------------------
// Platform Admin Slice
// -----------------------------------------------------------------------------

const platformAdminSlice = createSlice({
  name: "platformAdmin",

  initialState,

  reducers: {
    clearPlatformAdminProfile: (state) => {
      state.profile = null;
      state.error = null;
    },

    clearPlatformAdminAccounts: (state) => {
      state.accounts = [];
      state.accountsPagination = initialState.accountsPagination;
      state.accountsError = null;
    },

    clearPlatformAdminError: (state) => {
      state.error = null;
      state.accountsError = null;
    },
  },

  extraReducers: (builder) => {
    builder
      // -----------------------------------------------------------------------
      // Get Platform Admin Profile
      // -----------------------------------------------------------------------

      .addCase(getPlatformAdminProfile.pending, (state) => {
        state.loading = true;
        state.error = null;
      })

      .addCase(getPlatformAdminProfile.fulfilled, (state, action) => {
        state.loading = false;
        state.error = null;

        state.profile = action.payload?.data || action.payload || null;
      })

      .addCase(getPlatformAdminProfile.rejected, (state, action) => {
        state.loading = false;
        state.error =
          action.payload || "Failed to fetch Platform Admin profile.";
      })

      // -----------------------------------------------------------------------
      // Get Platform Admin Accounts
      // -----------------------------------------------------------------------

      .addCase(getPlatformAdminAccounts.pending, (state) => {
        state.accountsLoading = true;
        state.accountsError = null;
      })

      .addCase(getPlatformAdminAccounts.fulfilled, (state, action) => {
        state.accountsLoading = false;
        state.accountsError = null;

        state.accounts = action.payload?.data || [];

        state.accountsPagination = {
          ...initialState.accountsPagination,
          ...(action.payload?.meta || {}),
        };
      })

      .addCase(getPlatformAdminAccounts.rejected, (state, action) => {
        state.accountsLoading = false;
        state.accountsError = action.payload || "Failed to fetch Accounts.";
      });
  },
});

// -----------------------------------------------------------------------------
// Actions
// -----------------------------------------------------------------------------

export const {
  clearPlatformAdminProfile,
  clearPlatformAdminAccounts,
  clearPlatformAdminError,
} = platformAdminSlice.actions;

// -----------------------------------------------------------------------------
// Reducer
// -----------------------------------------------------------------------------

export default platformAdminSlice.reducer;
