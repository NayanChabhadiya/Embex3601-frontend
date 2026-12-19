import { createAsyncThunk } from "@reduxjs/toolkit";

import {
  fetchAccessibleAccounts,
  selectActiveAccount,
} from "./active-account.thunks.js";

import { ACTIVE_ACCOUNT_SELECTION } from "../constants/active-account.constants.js";

import { ACTIVE_ACCOUNT_MESSAGES } from "../constants/active-account.messages.js";

const getAccountId = (account) => {
  const id = account?.id ?? account?._id ?? null;
  return id ? String(id).toLowerCase() : null;
};

export const initializeActiveAccount = createAsyncThunk(
  "activeAccount/initializeActiveAccount",
  async (_, { dispatch, getState, rejectWithValue }) => {
    try {
      // Step 1: Load accessible Accounts.
      const result = await dispatch(fetchAccessibleAccounts()).unwrap();

      const accounts = result?.accounts ?? [];

      // Step 2: No Accounts available.
      if (accounts.length === 0) {
        return {
          selectionStatus: ACTIVE_ACCOUNT_SELECTION.NONE,
          activeAccount: null,
          message: ACTIVE_ACCOUNT_MESSAGES.NO_ACCOUNTS_AVAILABLE,
        };
      }

      // Step 3: Consider only ACTIVE Accounts.
      const activeAccounts = accounts.filter(
        (account) => account?.status === "ACTIVE",
      );

      // Step 4: No ACTIVE Accounts available.
      if (activeAccounts.length === 0) {
        return {
          selectionStatus: ACTIVE_ACCOUNT_SELECTION.NONE,
          activeAccount: null,
          message: ACTIVE_ACCOUNT_MESSAGES.ACCOUNT_ACCESS_DENIED,
        };
      }

      // Step 5: Preserve the previous selection if it is still accessible.
      const previousAccountId =
        getState().activeAccount?.activeAccountId ?? null;

      if (previousAccountId) {
        const previousAccount = activeAccounts.find(
          (account) => getAccountId(account) === previousAccountId,
        );

        if (previousAccount) {
          const validatedAccount = await dispatch(
            selectActiveAccount(previousAccountId),
          ).unwrap();

          return {
            selectionStatus: ACTIVE_ACCOUNT_SELECTION.SELECTED,
            activeAccount: validatedAccount,
            message: ACTIVE_ACCOUNT_MESSAGES.ACCOUNT_SELECTED,
          };
        }
      }

      // Step 6: Auto-select when exactly one ACTIVE Account exists.
      if (activeAccounts.length === 1) {
        const accountId = getAccountId(activeAccounts[0]);

        if (!accountId) {
          return rejectWithValue({
            message: ACTIVE_ACCOUNT_MESSAGES.ACCOUNT_ID_REQUIRED,
            errorCode: "INVALID_ACCOUNT_ID",
          });
        }

        const selectedAccount = await dispatch(
          selectActiveAccount(accountId),
        ).unwrap();

        return {
          selectionStatus: ACTIVE_ACCOUNT_SELECTION.SELECTED,
          activeAccount: selectedAccount,
          message: ACTIVE_ACCOUNT_MESSAGES.ACCOUNT_SELECTED,
        };
      }

      // Step 7: Multiple ACTIVE Accounts — user selection required.
      return {
        selectionStatus: ACTIVE_ACCOUNT_SELECTION.REQUIRED,
        activeAccount: null,
        message: ACTIVE_ACCOUNT_MESSAGES.MULTIPLE_ACCOUNTS_AVAILABLE,
      };
    } catch (error) {
      return rejectWithValue({
        message:
          error?.message ||
          error?.data?.message ||
          ACTIVE_ACCOUNT_MESSAGES.ACCOUNT_LOADING_FAILED,
        errorCode: error?.errorCode || "ACTIVE_ACCOUNT_INITIALIZATION_FAILED",
      });
    }
  },
);

export default initializeActiveAccount;
