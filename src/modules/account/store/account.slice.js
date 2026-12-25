import { createSlice } from "@reduxjs/toolkit";

import {
  createAccount,
  getMyAccounts,
  getAccountById,
  updateAccount,
  closeAccount,
} from "./account.thunks.js";

// -----------------------------------------------------------------------------
// Initial State
// -----------------------------------------------------------------------------

const initialState = {
  accounts: [],
  currentAccount: null,

  loading: false,
  submitting: false,

  error: null,
};

// -----------------------------------------------------------------------------
// Account Slice
// -----------------------------------------------------------------------------

const accountSlice = createSlice({
  name: "account",

  initialState,

  reducers: {
    // -------------------------------------------------------------------------
    // Set Current Account
    // -------------------------------------------------------------------------

    setCurrentAccount: (state, action) => {
      state.currentAccount = action.payload || null;
    },

    // -------------------------------------------------------------------------
    // Clear Account State
    // -------------------------------------------------------------------------

    clearAccountState: () => initialState,

    // -------------------------------------------------------------------------
    // Clear Account Error
    // -------------------------------------------------------------------------

    clearAccountError: (state) => {
      state.error = null;
    },
  },

  extraReducers: (builder) => {
    // =========================================================================
    // Create Account
    // =========================================================================

    builder
      .addCase(createAccount.pending, (state) => {
        state.submitting = true;
        state.error = null;
      })
      .addCase(createAccount.fulfilled, (state, action) => {
        state.submitting = false;
        state.error = null;

        const account =
          action.payload?.data?.account ||
          action.payload?.account ||
          action.payload?.data ||
          action.payload ||
          null;

        if (account) {
          state.accounts.unshift(account);
          state.currentAccount = account;
        }
      })
      .addCase(createAccount.rejected, (state, action) => {
        state.submitting = false;
        state.error = action.payload || "Failed to create account.";
      });

    // =========================================================================
    // Get My Accounts
    // =========================================================================

    builder
      .addCase(getMyAccounts.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(getMyAccounts.fulfilled, (state, action) => {
        state.loading = false;
        state.error = null;

        const accounts =
          action.payload?.data?.accounts ||
          action.payload?.accounts ||
          action.payload?.data ||
          action.payload ||
          [];

        state.accounts = Array.isArray(accounts) ? accounts : [];
      })
      .addCase(getMyAccounts.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || "Failed to fetch accounts.";
      });

    // =========================================================================
    // Get Account By ID
    // =========================================================================

    builder
      .addCase(getAccountById.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(getAccountById.fulfilled, (state, action) => {
        state.loading = false;
        state.error = null;

        const account =
          action.payload?.data?.account ||
          action.payload?.account ||
          action.payload?.data ||
          action.payload ||
          null;

        state.currentAccount = account;
      })
      .addCase(getAccountById.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || "Failed to fetch account.";
      });

    // =========================================================================
    // Update Account
    // =========================================================================

    builder
      .addCase(updateAccount.pending, (state) => {
        state.submitting = true;
        state.error = null;
      })
      .addCase(updateAccount.fulfilled, (state, action) => {
        state.submitting = false;
        state.error = null;

        const account =
          action.payload?.data?.account ||
          action.payload?.account ||
          action.payload?.data ||
          action.payload ||
          null;

        if (account) {
          state.currentAccount = account;

          const index = state.accounts.findIndex(
            (item) => item._id === account._id,
          );

          if (index !== -1) {
            state.accounts[index] = account;
          }
        }
      })
      .addCase(updateAccount.rejected, (state, action) => {
        state.submitting = false;
        state.error = action.payload || "Failed to update account.";
      });

    // =========================================================================
    // Close Account
    // =========================================================================

    builder
      .addCase(closeAccount.pending, (state) => {
        state.submitting = true;
        state.error = null;
      })
      .addCase(closeAccount.fulfilled, (state, action) => {
        state.submitting = false;
        state.error = null;

        const account =
          action.payload?.data?.account ||
          action.payload?.account ||
          action.payload?.data ||
          action.payload ||
          null;

        if (account?._id) {
          const index = state.accounts.findIndex(
            (item) => item._id === account._id,
          );

          if (index !== -1) {
            state.accounts[index] = account;
          }

          if (state.currentAccount?._id === account._id) {
            state.currentAccount = account;
          }
        }
      })
      .addCase(closeAccount.rejected, (state, action) => {
        state.submitting = false;
        state.error = action.payload || "Failed to close account.";
      });
  },
});

// -----------------------------------------------------------------------------
// Actions
// -----------------------------------------------------------------------------

export const { setCurrentAccount, clearAccountState, clearAccountError } =
  accountSlice.actions;

// -----------------------------------------------------------------------------
// Reducer
// -----------------------------------------------------------------------------

export default accountSlice.reducer;
