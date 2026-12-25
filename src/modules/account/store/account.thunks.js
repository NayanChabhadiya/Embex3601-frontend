import { createAsyncThunk } from "@reduxjs/toolkit";

import accountService from "../services/account.service.js";

// -----------------------------------------------------------------------------
// Create Account
// -----------------------------------------------------------------------------

export const createAccount = createAsyncThunk(
  "account/createAccount",
  async (payload, { rejectWithValue }) => {
    try {
      return await accountService.createAccount(payload);
    } catch (error) {
      return rejectWithValue(
        error?.response?.data || error?.message || "Failed to create account.",
      );
    }
  },
);

// -----------------------------------------------------------------------------
// Get My Accounts
// -----------------------------------------------------------------------------

export const getMyAccounts = createAsyncThunk(
  "account/getMyAccounts",
  async (_, { rejectWithValue }) => {
    try {
      return await accountService.getMyAccounts();
    } catch (error) {
      return rejectWithValue(
        error?.response?.data || error?.message || "Failed to fetch accounts.",
      );
    }
  },
);

// -----------------------------------------------------------------------------
// Get Account By ID
// -----------------------------------------------------------------------------

export const getAccountById = createAsyncThunk(
  "account/getAccountById",
  async (accountId, { rejectWithValue }) => {
    try {
      return await accountService.getAccountById(accountId);
    } catch (error) {
      return rejectWithValue(
        error?.response?.data || error?.message || "Failed to fetch account.",
      );
    }
  },
);

// -----------------------------------------------------------------------------
// Update Account
// -----------------------------------------------------------------------------

export const updateAccount = createAsyncThunk(
  "account/updateAccount",
  async ({ accountId, payload }, { rejectWithValue }) => {
    try {
      return await accountService.updateAccount(accountId, payload);
    } catch (error) {
      return rejectWithValue(
        error?.response?.data || error?.message || "Failed to update account.",
      );
    }
  },
);

// -----------------------------------------------------------------------------
// Close Account
// -----------------------------------------------------------------------------

export const closeAccount = createAsyncThunk(
  "account/closeAccount",
  async (accountId, { rejectWithValue }) => {
    try {
      return await accountService.closeAccount(accountId);
    } catch (error) {
      return rejectWithValue(
        error?.response?.data || error?.message || "Failed to close account.",
      );
    }
  },
);
