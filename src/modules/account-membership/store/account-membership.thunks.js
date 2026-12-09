import { createAsyncThunk } from "@reduxjs/toolkit";

import accountMembershipService from "../services/account-membership.service.js";

// -----------------------------------------------------------------------------
// Search Eligible Customer
// -----------------------------------------------------------------------------

export const searchEligibleCustomer = createAsyncThunk(
  "accountMembership/searchEligibleCustomer",
  async ({ accountId, email }, { rejectWithValue }) => {
    try {
      return await accountMembershipService.searchEligibleCustomer(
        accountId,
        email,
      );
    } catch (error) {
      return rejectWithValue(
        error.response?.data || {
          message: "Failed to search eligible customer.",
        },
      );
    }
  },
);

// -----------------------------------------------------------------------------
// Create Membership
// -----------------------------------------------------------------------------

export const createMembership = createAsyncThunk(
  "accountMembership/createMembership",
  async ({ accountId, payload }, { rejectWithValue }) => {
    try {
      return await accountMembershipService.createMembership(
        accountId,
        payload,
      );
    } catch (error) {
      return rejectWithValue(
        error.response?.data || {
          message: "Failed to create account membership.",
        },
      );
    }
  },
);

// -----------------------------------------------------------------------------
// Fetch All Memberships
// -----------------------------------------------------------------------------

export const fetchMemberships = createAsyncThunk(
  "accountMembership/fetchMemberships",
  async ({ accountId, params = {} }, { rejectWithValue }) => {
    try {
      return await accountMembershipService.getMemberships(accountId, params);
    } catch (error) {
      return rejectWithValue(
        error.response?.data || {
          message: "Failed to fetch account memberships.",
        },
      );
    }
  },
);

// -----------------------------------------------------------------------------
// Get Membership By ID
// -----------------------------------------------------------------------------

export const getMembershipById = createAsyncThunk(
  "accountMembership/getMembershipById",
  async ({ accountId, membershipId }, { rejectWithValue }) => {
    try {
      return await accountMembershipService.getMembershipById(
        accountId,
        membershipId,
      );
    } catch (error) {
      return rejectWithValue(
        error.response?.data || {
          message: "Failed to fetch account membership.",
        },
      );
    }
  },
);

// -----------------------------------------------------------------------------
// Update Membership
// -----------------------------------------------------------------------------

export const updateMembership = createAsyncThunk(
  "accountMembership/updateMembership",
  async ({ accountId, membershipId, payload }, { rejectWithValue }) => {
    try {
      return await accountMembershipService.updateMembership(
        accountId,
        membershipId,
        payload,
      );
    } catch (error) {
      return rejectWithValue(
        error.response?.data || {
          message: "Failed to update account membership.",
        },
      );
    }
  },
);

// -----------------------------------------------------------------------------
// Revoke Membership
// -----------------------------------------------------------------------------

export const revokeMembership = createAsyncThunk(
  "accountMembership/revokeMembership",
  async ({ accountId, membershipId }, { rejectWithValue }) => {
    try {
      return await accountMembershipService.revokeMembership(
        accountId,
        membershipId,
      );
    } catch (error) {
      return rejectWithValue(
        error.response?.data || {
          message: "Failed to revoke account membership.",
        },
      );
    }
  },
);
