import { createSlice } from "@reduxjs/toolkit";

import {
  createAccount,
  fetchAccounts,
  getAccountById,
  updateAccount,
} from "./account.thunks.js";

// -----------------------------------------------------------------------------
// Initial State
// -----------------------------------------------------------------------------

const initialState = {
  accounts: [],
  selectedAccount: null,

  pagination: {
    page: 1,
    limit: 10,
    total: 0,
    totalPages: 0,
    hasNextPage: false,
    hasPreviousPage: false,
  },

  loading: {
    list: false,
    create: false,
    details: false,
    update: false,
  },

  error: {
    list: null,
    create: null,
    details: null,
    update: null,
  },
};

// -----------------------------------------------------------------------------
// Helpers
// -----------------------------------------------------------------------------

const getErrorMessage = (error) =>
  error?.message || "Something went wrong. Please try again.";

const getResponseData = (payload) => payload?.data ?? null;

const getAccountId = (account) => {
  const id = account?.id ?? account?._id ?? null;

  return id === null || id === undefined ? null : String(id);
};

const updateAccountInState = (state, updatedAccount) => {
  if (!updatedAccount) return;

  const updatedAccountId = getAccountId(updatedAccount);

  if (!updatedAccountId) return;

  const index = state.accounts.findIndex(
    (account) => getAccountId(account) === updatedAccountId,
  );

  if (index !== -1) {
    state.accounts[index] = {
      ...state.accounts[index],
      ...updatedAccount,
    };
  }

  if (getAccountId(state.selectedAccount) === updatedAccountId) {
    state.selectedAccount = {
      ...state.selectedAccount,
      ...updatedAccount,
    };
  }
};

// -----------------------------------------------------------------------------
// Account Slice
// -----------------------------------------------------------------------------

const accountSlice = createSlice({
  name: "account",
  initialState,

  reducers: {
    clearAccountErrors: (state) => {
      Object.keys(state.error).forEach((key) => {
        state.error[key] = null;
      });
    },

    clearAccountError: (state, action) => {
      const key = action.payload;

      if (Object.hasOwn(state.error, key)) {
        state.error[key] = null;
      }
    },

    clearSelectedAccount: (state) => {
      state.selectedAccount = null;
    },

    resetAccountState: () => initialState,
  },

  extraReducers: (builder) => {
    builder

      // -----------------------------------------------------------------------
      // Create Account
      // -----------------------------------------------------------------------

      .addCase(createAccount.pending, (state) => {
        state.loading.create = true;
        state.error.create = null;
      })
      .addCase(createAccount.fulfilled, (state, action) => {
        state.loading.create = false;

        const account = getResponseData(action.payload);

        if (account) {
          state.selectedAccount = account;
        }
      })
      .addCase(createAccount.rejected, (state, action) => {
        state.loading.create = false;
        state.error.create = getErrorMessage(action.payload);
      })

      // -----------------------------------------------------------------------
      // Fetch All Accounts
      // -----------------------------------------------------------------------

      .addCase(fetchAccounts.pending, (state) => {
        state.loading.list = true;
        state.error.list = null;
      })
      .addCase(fetchAccounts.fulfilled, (state, action) => {
        state.loading.list = false;

        state.accounts = getResponseData(action.payload) || [];

        state.pagination = {
          ...state.pagination,
          ...(action.payload?.meta || {}),
        };
      })
      .addCase(fetchAccounts.rejected, (state, action) => {
        state.loading.list = false;
        state.error.list = getErrorMessage(action.payload);
      })

      // -----------------------------------------------------------------------
      // Get Account By ID
      // -----------------------------------------------------------------------

      .addCase(getAccountById.pending, (state) => {
        state.loading.details = true;
        state.error.details = null;
      })
      .addCase(getAccountById.fulfilled, (state, action) => {
        state.loading.details = false;

        state.selectedAccount = getResponseData(action.payload);
      })
      .addCase(getAccountById.rejected, (state, action) => {
        state.loading.details = false;
        state.error.details = getErrorMessage(action.payload);
      })

      // -----------------------------------------------------------------------
      // Update Account
      // -----------------------------------------------------------------------

      .addCase(updateAccount.pending, (state) => {
        state.loading.update = true;
        state.error.update = null;
      })
      .addCase(updateAccount.fulfilled, (state, action) => {
        state.loading.update = false;

        const account = getResponseData(action.payload);

        if (account) {
          updateAccountInState(state, account);
        }
      })
      .addCase(updateAccount.rejected, (state, action) => {
        state.loading.update = false;
        state.error.update = getErrorMessage(action.payload);
      });
  },
});

// -----------------------------------------------------------------------------
// Actions & Reducer
// -----------------------------------------------------------------------------

export const {
  clearAccountErrors,
  clearAccountError,
  clearSelectedAccount,
  resetAccountState,
} = accountSlice.actions;

export default accountSlice.reducer;
