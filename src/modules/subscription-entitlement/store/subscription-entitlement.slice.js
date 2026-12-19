import { createSlice } from "@reduxjs/toolkit";

import { fetchCurrentSubscriptionEntitlement } from "./subscription-entitlement.thunks.js";

import {
  clearActiveAccount,
  resetActiveAccountState,
} from "../../active-account/store/active-account.slice.js";

import { selectActiveAccount } from "../../active-account/store/active-account.thunks.js";

import { initializeActiveAccount } from "../../active-account/store/active-account.bootstrap.js";

import {
  logoutUser,
  logoutAllSessions,
  refreshAuthToken,
  loginUser,
} from "../../identity/auth/store/auth.thunks.js";

// -----------------------------------------------------------------------------
// Initial State
// -----------------------------------------------------------------------------

const initialState = {
  accountId: null,
  entitlement: null,
  requestId: null,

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
      state.accountId = null;
      state.entitlement = null;
      state.requestId = null;
      state.loading = false;
      state.error = null;
    },

    resetSubscriptionEntitlementState: () => ({ ...initialState }),
  },

  extraReducers: (builder) => {
    builder

      // -----------------------------------------------------------------------
      // Fetch Current Account Subscription Entitlement
      // -----------------------------------------------------------------------

      .addCase(fetchCurrentSubscriptionEntitlement.pending, (state, action) => {
        const requestedAccountId = action.meta.arg;

        if (state.accountId !== requestedAccountId) {
          state.entitlement = null;
        }

        state.accountId = requestedAccountId;
        state.requestId = action.meta.requestId;
        state.loading = true;
        state.error = null;
      })

      .addCase(
        fetchCurrentSubscriptionEntitlement.fulfilled,
        (state, action) => {
          // Ignore stale responses from another Account or older request.
          if (
            state.accountId !== action.meta.arg ||
            state.requestId !== action.meta.requestId
          ) {
            return;
          }

          state.requestId = null;
          state.loading = false;
          state.entitlement = getResponseData(action.payload);
          state.error = null;
        },
      )

      .addCase(
        fetchCurrentSubscriptionEntitlement.rejected,
        (state, action) => {
          // Ignore stale failures from another Account or older request.
          if (
            state.accountId !== action.meta.arg ||
            state.requestId !== action.meta.requestId
          ) {
            return;
          }

          state.requestId = null;
          state.loading = false;
          state.entitlement = null;
          state.error = getErrorMessage(action.payload);
        },
      )

      // -----------------------------------------------------------------------
      // Active Account Lifecycle
      // -----------------------------------------------------------------------

      .addCase(selectActiveAccount.pending, () => ({ ...initialState }))

      .addCase(clearActiveAccount, () => ({ ...initialState }))

      .addCase(resetActiveAccountState, () => ({ ...initialState }))

      .addCase(initializeActiveAccount.pending, () => ({ ...initialState }))

      // -----------------------------------------------------------------------
      // Authentication Lifecycle
      // -----------------------------------------------------------------------

      .addCase(loginUser.fulfilled, () => ({ ...initialState }))

      .addCase(logoutUser.fulfilled, () => ({ ...initialState }))

      .addCase(logoutAllSessions.fulfilled, () => ({ ...initialState }))

      .addCase(refreshAuthToken.rejected, () => ({ ...initialState }));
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
