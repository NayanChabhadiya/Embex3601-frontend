import { createSlice } from "@reduxjs/toolkit";

import {
  ACTIVE_ACCOUNT_STATUS,
  ACTIVE_ACCOUNT_SELECTION,
} from "../constants/active-account.constants.js";

import { ACTIVE_ACCOUNT_MESSAGES } from "../constants/active-account.messages.js";

import {
  fetchAccessibleAccounts,
  selectActiveAccount,
} from "./active-account.thunks.js";

import { initializeActiveAccount } from "./active-account.bootstrap.js";

import {
  logoutUser,
  logoutAllSessions,
  refreshAuthToken,
} from "../../identity/auth/store/auth.thunks.js";

// -----------------------------------------------------------------------------
// Initial State
// -----------------------------------------------------------------------------

const initialState = {
  accounts: [],
  totalAccounts: 0,
  selectionRequestId: null,

  activeAccount: null,
  activeAccountId: null,

  selectionStatus: ACTIVE_ACCOUNT_SELECTION.NONE,

  status: ACTIVE_ACCOUNT_STATUS.IDLE,
  loading: false,
  initializing: false,
  error: null,
};

// -----------------------------------------------------------------------------
// Helpers
// -----------------------------------------------------------------------------

const getAccountId = (account) => {
  const id = account?.id ?? account?._id ?? null;
  return id ? String(id).toLowerCase() : null;
};

// -----------------------------------------------------------------------------
// Active Account Slice
// -----------------------------------------------------------------------------

const activeAccountSlice = createSlice({
  name: "activeAccount",
  initialState,

  reducers: {
    clearActiveAccount: (state) => {
      state.selectionRequestId = null;
      state.activeAccount = null;
      state.activeAccountId = null;

      state.selectionStatus = state.accounts.some(
        (account) => account?.status === "ACTIVE",
      )
        ? ACTIVE_ACCOUNT_SELECTION.REQUIRED
        : ACTIVE_ACCOUNT_SELECTION.NONE;

      state.error = null;
    },

    resetActiveAccountState: () => ({ ...initialState }),

    clearActiveAccountError: (state) => {
      state.error = null;
    },
  },

  extraReducers: (builder) => {
    builder

      // -----------------------------------------------------------------------
      // Fetch Accessible Accounts
      // -----------------------------------------------------------------------

      .addCase(fetchAccessibleAccounts.pending, (state) => {
        if (!state.initializing) {
          state.status = ACTIVE_ACCOUNT_STATUS.LOADING;
          state.loading = true;
        }

        state.error = null;
      })

      .addCase(fetchAccessibleAccounts.fulfilled, (state, action) => {
        state.accounts = action.payload.accounts;
        state.totalAccounts = action.payload.total;

        const currentActiveAccount = state.accounts.find(
          (account) =>
            getAccountId(account) === state.activeAccountId &&
            account?.status === "ACTIVE",
        );

        if (currentActiveAccount) {
          state.activeAccount = currentActiveAccount;
          state.selectionStatus = ACTIVE_ACCOUNT_SELECTION.SELECTED;
        } else {
          state.activeAccount = null;
          state.activeAccountId = null;

          state.selectionStatus = state.accounts.some(
            (account) => account?.status === "ACTIVE",
          )
            ? ACTIVE_ACCOUNT_SELECTION.REQUIRED
            : ACTIVE_ACCOUNT_SELECTION.NONE;
        }

        if (!state.initializing) {
          state.status = ACTIVE_ACCOUNT_STATUS.SUCCEEDED;
          state.loading = false;
        }
      })

      .addCase(fetchAccessibleAccounts.rejected, (state, action) => {
        if (!state.initializing) {
          state.status = ACTIVE_ACCOUNT_STATUS.FAILED;
          state.loading = false;
        }

        state.error =
          action.payload?.message ||
          ACTIVE_ACCOUNT_MESSAGES.ACCOUNT_LOADING_FAILED;
      })

      // -----------------------------------------------------------------------
      // Select Active Account
      // -----------------------------------------------------------------------

      .addCase(selectActiveAccount.pending, (state, action) => {
        state.selectionRequestId = action.meta.requestId;

        if (!state.initializing) {
          state.loading = true;
        }

        state.error = null;
      })

      .addCase(selectActiveAccount.fulfilled, (state, action) => {
        if (state.selectionRequestId !== action.meta.requestId) {
          return;
        }

        state.selectionRequestId = null;
        const account = action.payload;
        const accountId = getAccountId(account);

        if (!accountId) {
          state.error = ACTIVE_ACCOUNT_MESSAGES.ACCOUNT_NOT_FOUND;

          if (!state.initializing) {
            state.loading = false;
          }

          return;
        }

        state.activeAccount = account;
        state.activeAccountId = accountId;
        state.selectionStatus = ACTIVE_ACCOUNT_SELECTION.SELECTED;

        if (!state.initializing) {
          state.status = ACTIVE_ACCOUNT_STATUS.SUCCEEDED;
          state.loading = false;
        }

        state.error = null;
      })

      .addCase(selectActiveAccount.rejected, (state, action) => {
        if (state.selectionRequestId !== action.meta.requestId) {
          return;
        }

        state.selectionRequestId = null;
        if (!state.initializing) {
          state.loading = false;
        }

        state.error =
          action.payload?.message ||
          ACTIVE_ACCOUNT_MESSAGES.ACCOUNT_SELECTION_FAILED;
      })

      // -----------------------------------------------------------------------
      // Initialize Active Account
      // -----------------------------------------------------------------------

      .addCase(initializeActiveAccount.pending, (state) => {
        state.initializing = true;
        state.selectionRequestId = null;
        state.status = ACTIVE_ACCOUNT_STATUS.LOADING;
        state.loading = true;
        state.error = null;
      })

      .addCase(initializeActiveAccount.fulfilled, (state, action) => {
        state.initializing = false;
        state.status = ACTIVE_ACCOUNT_STATUS.SUCCEEDED;
        state.loading = false;
        state.error = null;

        state.selectionStatus = action.payload.selectionStatus;

        if (action.payload.activeAccount) {
          const account = action.payload.activeAccount;

          state.activeAccount = account;
          state.activeAccountId = getAccountId(account);
        } else {
          state.activeAccount = null;
          state.activeAccountId = null;
        }
      })

      .addCase(initializeActiveAccount.rejected, (state, action) => {
        state.initializing = false;
        state.status = ACTIVE_ACCOUNT_STATUS.FAILED;
        state.loading = false;

        state.error =
          action.payload?.message ||
          ACTIVE_ACCOUNT_MESSAGES.ACCOUNT_LOADING_FAILED;
      })

      // -----------------------------------------------------------------------
      // Authentication Lifecycle
      // -----------------------------------------------------------------------

      .addCase(logoutUser.fulfilled, () => ({ ...initialState }))
      .addCase(logoutAllSessions.fulfilled, () => ({ ...initialState }))
      .addCase(refreshAuthToken.rejected, () => ({ ...initialState }));
  },
});

// -----------------------------------------------------------------------------
// Actions & Reducer
// -----------------------------------------------------------------------------

export const {
  clearActiveAccount,
  resetActiveAccountState,
  clearActiveAccountError,
} = activeAccountSlice.actions;

export default activeAccountSlice.reducer;
