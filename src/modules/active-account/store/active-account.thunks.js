import { createAsyncThunk } from "@reduxjs/toolkit";

import activeAccountService from "../services/active-account.service.js";
import { ACTIVE_ACCOUNT_MESSAGES } from "../constants/active-account.messages.js";

// -----------------------------------------------------------------------------
// Error Handler
// -----------------------------------------------------------------------------

const getErrorPayload = (error, fallbackMessage) => ({
  message: error?.response?.data?.message || error?.message || fallbackMessage,
  errorCode: error?.response?.data?.errorCode || "REQUEST_FAILED",
});

// -----------------------------------------------------------------------------
// Helpers
// -----------------------------------------------------------------------------

const getResponseData = (payload) => payload?.data ?? null;

const getAccountId = (account) => {
  const id = account?.id ?? account?._id ?? null;
  return id ? String(id).toLowerCase() : null;
};

// -----------------------------------------------------------------------------
// Fetch Accessible Accounts
// -----------------------------------------------------------------------------

export const fetchAccessibleAccounts = createAsyncThunk(
  "activeAccount/fetchAccessibleAccounts",
  async (_, { rejectWithValue }) => {
    try {
      const response = await activeAccountService.getAccounts({
        page: 1,
        limit: 100,
        sortOrder: "desc",
      });

      const accounts = getResponseData(response);

      if (!Array.isArray(accounts)) {
        return rejectWithValue({
          message: ACTIVE_ACCOUNT_MESSAGES.ACCOUNT_LOADING_FAILED,
          errorCode: "INVALID_ACCOUNTS_RESPONSE",
        });
      }

      return {
        accounts,
        total: response?.meta?.total ?? accounts.length,
      };
    } catch (error) {
      return rejectWithValue(
        getErrorPayload(error, ACTIVE_ACCOUNT_MESSAGES.ACCOUNT_LOADING_FAILED),
      );
    }
  },
);

// -----------------------------------------------------------------------------
// Select Active Account
// -----------------------------------------------------------------------------

export const selectActiveAccount = createAsyncThunk(
  "activeAccount/selectActiveAccount",
  async (accountId, { getState, rejectWithValue }) => {
    try {
      if (
        !accountId ||
        typeof accountId !== "string" ||
        !/^[a-f\d]{24}$/i.test(accountId)
      ) {
        return rejectWithValue({
          message: ACTIVE_ACCOUNT_MESSAGES.ACCOUNT_ID_REQUIRED,
          errorCode: "INVALID_ACCOUNT_ID",
        });
      }

      const normalizedAccountId = accountId.toLowerCase();

      const accounts = getState().activeAccount?.accounts ?? [];

      const accessibleAccount = accounts.find(
        (account) => getAccountId(account) === normalizedAccountId,
      );

      if (!accessibleAccount) {
        return rejectWithValue({
          message: ACTIVE_ACCOUNT_MESSAGES.ACCOUNT_ACCESS_DENIED,
          errorCode: "ACCOUNT_ACCESS_DENIED",
        });
      }

      // Verify Account access again through the backend.
      const response =
        await activeAccountService.getAccountById(normalizedAccountId);
      const account = getResponseData(response);

      if (!account || getAccountId(account) !== normalizedAccountId) {
        return rejectWithValue({
          message: ACTIVE_ACCOUNT_MESSAGES.ACCOUNT_NOT_FOUND,
          errorCode: "ACCOUNT_NOT_FOUND",
        });
      }

      if (account.status !== "ACTIVE") {
        return rejectWithValue({
          message: ACTIVE_ACCOUNT_MESSAGES.ACCOUNT_ACCESS_DENIED,
          errorCode: "ACCOUNT_NOT_ACTIVE",
        });
      }

      return account;
    } catch (error) {
      return rejectWithValue(
        getErrorPayload(
          error,
          ACTIVE_ACCOUNT_MESSAGES.ACCOUNT_SELECTION_FAILED,
        ),
      );
    }
  },
);
