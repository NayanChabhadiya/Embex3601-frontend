import { createAsyncThunk } from "@reduxjs/toolkit";

import accountMembershipService from "../services/account-membership.service.js";

// -----------------------------------------------------------------------------
// Get My Memberships
// -----------------------------------------------------------------------------

export const getMyMemberships = createAsyncThunk(
  "accountMembership/getMyMemberships",
  async (_, { rejectWithValue }) => {
    try {
      return await accountMembershipService.getMyMemberships();
    } catch (error) {
      return rejectWithValue(
        error?.response?.data ||
          error?.message ||
          "Failed to fetch memberships.",
      );
    }
  },
);

// -----------------------------------------------------------------------------
// Get Account Memberships
// -----------------------------------------------------------------------------

export const getAccountMemberships = createAsyncThunk(
  "accountMembership/getAccountMemberships",
  async (accountId, { rejectWithValue }) => {
    try {
      return await accountMembershipService.getByAccount(accountId);
    } catch (error) {
      return rejectWithValue(
        error?.response?.data ||
          error?.message ||
          "Failed to fetch account memberships.",
      );
    }
  },
);

// -----------------------------------------------------------------------------
// Get Membership Management Context
// -----------------------------------------------------------------------------

export const getManagementContext = createAsyncThunk(
  "accountMembership/getManagementContext",
  async (accountId, { rejectWithValue }) => {
    try {
      return await accountMembershipService.getManagementContext(accountId);
    } catch (error) {
      return rejectWithValue(
        error?.response?.data ||
          error?.message ||
          "Failed to fetch membership management context.",
      );
    }
  },
);

// -----------------------------------------------------------------------------
// Find Eligible Customer By Email
// -----------------------------------------------------------------------------

export const findEligibleCustomerByEmail = createAsyncThunk(
  "accountMembership/findEligibleCustomerByEmail",
  async ({ accountId, email }, { rejectWithValue }) => {
    try {
      return await accountMembershipService.findEligibleCustomerByEmail(
        accountId,
        email,
      );
    } catch (error) {
      return rejectWithValue(
        error?.response?.data ||
          error?.message ||
          "Failed to find eligible customer.",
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
        error?.response?.data ||
          error?.message ||
          "Failed to create membership.",
      );
    }
  },
);

// -----------------------------------------------------------------------------
// Update Membership Role
// -----------------------------------------------------------------------------

export const updateMembershipRole = createAsyncThunk(
  "accountMembership/updateMembershipRole",
  async ({ accountId, membershipId, payload }, { rejectWithValue }) => {
    try {
      return await accountMembershipService.updateMembershipRole(
        accountId,
        membershipId,
        payload,
      );
    } catch (error) {
      return rejectWithValue(
        error?.response?.data ||
          error?.message ||
          "Failed to update membership role.",
      );
    }
  },
);

// -----------------------------------------------------------------------------
// Update Membership Status
// -----------------------------------------------------------------------------

export const updateMembershipStatus = createAsyncThunk(
  "accountMembership/updateMembershipStatus",
  async ({ accountId, membershipId, payload }, { rejectWithValue }) => {
    try {
      return await accountMembershipService.updateMembershipStatus(
        accountId,
        membershipId,
        payload,
      );
    } catch (error) {
      return rejectWithValue(
        error?.response?.data ||
          error?.message ||
          "Failed to update membership status.",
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
        error?.response?.data ||
          error?.message ||
          "Failed to revoke membership.",
      );
    }
  },
);
