import { createSlice } from "@reduxjs/toolkit";

import { getPlatformAdminProfile } from "./platform-admin.thunks.js";

// -----------------------------------------------------------------------------
// Initial State
// -----------------------------------------------------------------------------

const initialState = {
  profile: null,
  loading: false,
  error: null,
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

    clearPlatformAdminError: (state) => {
      state.error = null;
    },
  },

  extraReducers: (builder) => {
    builder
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
      });
  },
});

// -----------------------------------------------------------------------------
// Actions
// -----------------------------------------------------------------------------

export const { clearPlatformAdminProfile, clearPlatformAdminError } =
  platformAdminSlice.actions;

// -----------------------------------------------------------------------------
// Reducer
// -----------------------------------------------------------------------------

export default platformAdminSlice.reducer;
