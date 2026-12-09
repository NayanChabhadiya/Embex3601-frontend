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
        error.response?.data || {
          message: "Failed to create account.",
        },
      );
    }
  },
);

// -----------------------------------------------------------------------------
// Fetch All Accounts
// -----------------------------------------------------------------------------

export const fetchAccounts = createAsyncThunk(
  "account/fetchAccounts",
  async (params = {}, { rejectWithValue }) => {
    try {
      return await accountService.getAccounts(params);
    } catch (error) {
      return rejectWithValue(
        error.response?.data || {
          message: "Failed to fetch accounts.",
        },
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
        error.response?.data || {
          message: "Failed to fetch account.",
        },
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
        error.response?.data || {
          message: "Failed to update account.",
        },
      );
    }
  },
);
