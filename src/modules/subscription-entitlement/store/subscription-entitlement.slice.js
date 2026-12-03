import { createSlice } from "@reduxjs/toolkit";

import { fetchCurrentSubscriptionEntitlement } from "./subscription-entitlement.thunks.js";

// -----------------------------------------------------------------------------
// Initial State
// -----------------------------------------------------------------------------

const initialState = {
  entitlement: null,

  loading: false,
  error: null,
};

// -----------------------------------------------------------------------------
// Helpers
// -----------------------------------------------------------------------------

const getErrorMessage = (error) =>
  error?.message || "Something went wrong. Please try again.";

const getResponseData = (payload) => payload?.data ?? null;

// -----------------------------------------------------------------------------
// Subscription Entitlement Slice
// -----------------------------------------------------------------------------

const subscriptionEntitlementSlice = createSlice({
  name: "subscriptionEntitlement",
  initialState,

  reducers: {
    clearSubscriptionEntitlementError: (state) => {
      state.error = null;
    },

    clearSubscriptionEntitlement: (state) => {
      state.entitlement = null;
      state.error = null;
    },

    resetSubscriptionEntitlementState: () => initialState,
  },

  extraReducers: (builder) => {
    builder

      // -----------------------------------------------------------------------
      // Fetch Current Subscription Entitlement
      // -----------------------------------------------------------------------

      .addCase(fetchCurrentSubscriptionEntitlement.pending, (state) => {
        state.loading = true;
        state.error = null;
      })

      .addCase(
        fetchCurrentSubscriptionEntitlement.fulfilled,
        (state, action) => {
          state.loading = false;
          state.entitlement = getResponseData(action.payload);
        },
      )

      .addCase(
        fetchCurrentSubscriptionEntitlement.rejected,
        (state, action) => {
          state.loading = false;
          state.error = getErrorMessage(action.payload);
        },
      );
  },
});

// -----------------------------------------------------------------------------
// Actions & Reducer
// -----------------------------------------------------------------------------

export const {
  clearSubscriptionEntitlementError,
  clearSubscriptionEntitlement,
  resetSubscriptionEntitlementState,
} = subscriptionEntitlementSlice.actions;

export default subscriptionEntitlementSlice.reducer;
