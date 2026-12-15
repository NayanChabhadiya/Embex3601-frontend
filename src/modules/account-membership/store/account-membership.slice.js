import { createSlice } from "@reduxjs/toolkit";

import {
  searchEligibleCustomer,
  createMembership,
  fetchMemberships,
  getMembershipById,
  updateMembership,
  revokeMembership,
} from "./account-membership.thunks.js";

// -----------------------------------------------------------------------------
// Initial State
// -----------------------------------------------------------------------------

const createInitialState = () => ({
  accountId: null,

  memberships: [],
  selectedMembership: null,
  searchedUser: null,

  pagination: {
    page: 1,
    limit: 10,
    total: 0,
    totalPages: 0,
    hasNextPage: false,
    hasPreviousPage: false,
  },

  loading: {
    searchUser: false,
    list: false,
    create: false,
    details: false,
    update: false,
    revoke: false,
  },

  error: {
    searchUser: null,
    list: null,
    create: null,
    details: null,
    update: null,
    revoke: null,
  },

  requestIds: {
    searchUser: null,
    list: null,
    create: null,
    details: null,
    update: null,
    revoke: null,
  },
});

// -----------------------------------------------------------------------------
// Helpers
// -----------------------------------------------------------------------------

const getErrorMessage = (error) =>
  error?.message || "Something went wrong. Please try again.";

const getResponseData = (payload) => payload?.data ?? null;

const normalizeAccountId = (accountId) =>
  accountId === null || accountId === undefined ? null : String(accountId);

const isCurrentAccountRequest = (state, action) =>
  normalizeAccountId(action.meta?.arg?.accountId) === state.accountId;

const isLatestRequest = (state, action, key) =>
  state.requestIds[key] === action.meta.requestId;

const getMembershipId = (membership) => {
  const id = membership?.id ?? membership?._id ?? null;

  return id === null || id === undefined ? null : String(id);
};

const updateMembershipInState = (state, updatedMembership) => {
  if (!updatedMembership) return;

  const updatedMembershipId = getMembershipId(updatedMembership);

  if (!updatedMembershipId) return;

  const index = state.memberships.findIndex(
    (membership) => getMembershipId(membership) === updatedMembershipId,
  );

  if (index !== -1) {
    state.memberships[index] = {
      ...state.memberships[index],
      ...updatedMembership,
    };
  }

  if (getMembershipId(state.selectedMembership) === updatedMembershipId) {
    state.selectedMembership = {
      ...state.selectedMembership,
      ...updatedMembership,
    };
  }
};

// -----------------------------------------------------------------------------
// Account Membership Slice
// -----------------------------------------------------------------------------

const accountMembershipSlice = createSlice({
  name: "accountMembership",
  initialState: createInitialState(),

  reducers: {
    // -------------------------------------------------------------------------
    // Set Active Account Context
    // -------------------------------------------------------------------------

    setMembershipAccountId: (state, action) => {
      const nextAccountId = normalizeAccountId(action.payload);

      if (state.accountId === nextAccountId) return;

      return {
        ...createInitialState(),
        accountId: nextAccountId,
      };
    },

    // -------------------------------------------------------------------------
    // Clear Errors
    // -------------------------------------------------------------------------

    clearMembershipErrors: (state) => {
      Object.keys(state.error).forEach((key) => {
        state.error[key] = null;
      });
    },

    clearMembershipError: (state, action) => {
      const key = action.payload;

      if (Object.hasOwn(state.error, key)) {
        state.error[key] = null;
      }
    },

    // -------------------------------------------------------------------------
    // Clear Searched User
    // -------------------------------------------------------------------------

    clearSearchedUser: (state) => {
      state.searchedUser = null;
      state.error.searchUser = null;
    },

    // -------------------------------------------------------------------------
    // Clear Selected Membership
    // -------------------------------------------------------------------------

    clearSelectedMembership: (state) => {
      state.selectedMembership = null;
      state.error.details = null;
    },

    // -------------------------------------------------------------------------
    // Reset State
    // -------------------------------------------------------------------------

    resetAccountMembershipState: () => createInitialState(),
  },

  extraReducers: (builder) => {
    builder

      // -----------------------------------------------------------------------
      // Search Eligible Customer
      // -----------------------------------------------------------------------

      .addCase(searchEligibleCustomer.pending, (state, action) => {
        if (!isCurrentAccountRequest(state, action)) return;

        state.loading.searchUser = true;
        state.error.searchUser = null;
        state.searchedUser = null;
        state.requestIds.searchUser = action.meta.requestId;
      })

      .addCase(searchEligibleCustomer.fulfilled, (state, action) => {
        if (
          !isCurrentAccountRequest(state, action) ||
          !isLatestRequest(state, action, "searchUser")
        ) {
          return;
        }

        state.loading.searchUser = false;
        state.requestIds.searchUser = null;
        state.searchedUser = getResponseData(action.payload);
      })

      .addCase(searchEligibleCustomer.rejected, (state, action) => {
        if (
          !isCurrentAccountRequest(state, action) ||
          !isLatestRequest(state, action, "searchUser")
        ) {
          return;
        }

        state.loading.searchUser = false;
        state.requestIds.searchUser = null;
        state.error.searchUser = getErrorMessage(action.payload);
      })

      // -----------------------------------------------------------------------
      // Create Membership
      // -----------------------------------------------------------------------

      .addCase(createMembership.pending, (state, action) => {
        if (!isCurrentAccountRequest(state, action)) return;

        state.loading.create = true;
        state.error.create = null;
        state.requestIds.create = action.meta.requestId;
      })

      .addCase(createMembership.fulfilled, (state, action) => {
        if (
          !isCurrentAccountRequest(state, action) ||
          !isLatestRequest(state, action, "create")
        ) {
          return;
        }

        state.loading.create = false;
        state.requestIds.create = null;

        const membership = getResponseData(action.payload);

        if (membership) {
          state.selectedMembership = membership;
          state.searchedUser = null;
          state.pagination.total += 1;
        }
      })

      .addCase(createMembership.rejected, (state, action) => {
        if (
          !isCurrentAccountRequest(state, action) ||
          !isLatestRequest(state, action, "create")
        ) {
          return;
        }

        state.loading.create = false;
        state.requestIds.create = null;
        state.error.create = getErrorMessage(action.payload);
      })

      // -----------------------------------------------------------------------
      // Fetch All Memberships
      // -----------------------------------------------------------------------

      .addCase(fetchMemberships.pending, (state, action) => {
        if (!isCurrentAccountRequest(state, action)) return;

        state.loading.list = true;
        state.error.list = null;
        state.requestIds.list = action.meta.requestId;
      })

      .addCase(fetchMemberships.fulfilled, (state, action) => {
        if (
          !isCurrentAccountRequest(state, action) ||
          !isLatestRequest(state, action, "list")
        ) {
          return;
        }

        state.loading.list = false;
        state.requestIds.list = null;

        state.memberships = getResponseData(action.payload) || [];

        state.pagination = {
          ...state.pagination,
          ...(action.payload?.meta || {}),
        };
      })

      .addCase(fetchMemberships.rejected, (state, action) => {
        if (
          !isCurrentAccountRequest(state, action) ||
          !isLatestRequest(state, action, "list")
        ) {
          return;
        }

        state.loading.list = false;
        state.requestIds.list = null;
        state.error.list = getErrorMessage(action.payload);
      })

      // -----------------------------------------------------------------------
      // Get Membership By ID
      // -----------------------------------------------------------------------

      .addCase(getMembershipById.pending, (state, action) => {
        if (!isCurrentAccountRequest(state, action)) return;

        state.loading.details = true;
        state.error.details = null;
        state.requestIds.details = action.meta.requestId;
      })

      .addCase(getMembershipById.fulfilled, (state, action) => {
        if (
          !isCurrentAccountRequest(state, action) ||
          !isLatestRequest(state, action, "details")
        ) {
          return;
        }

        state.loading.details = false;
        state.requestIds.details = null;
        state.selectedMembership = getResponseData(action.payload);
      })

      .addCase(getMembershipById.rejected, (state, action) => {
        if (
          !isCurrentAccountRequest(state, action) ||
          !isLatestRequest(state, action, "details")
        ) {
          return;
        }

        state.loading.details = false;
        state.requestIds.details = null;
        state.error.details = getErrorMessage(action.payload);
      })

      // -----------------------------------------------------------------------
      // Update Membership
      // -----------------------------------------------------------------------

      .addCase(updateMembership.pending, (state, action) => {
        if (!isCurrentAccountRequest(state, action)) return;

        state.loading.update = true;
        state.error.update = null;
        state.requestIds.update = action.meta.requestId;
      })

      .addCase(updateMembership.fulfilled, (state, action) => {
        if (
          !isCurrentAccountRequest(state, action) ||
          !isLatestRequest(state, action, "update")
        ) {
          return;
        }

        state.loading.update = false;
        state.requestIds.update = null;

        const membership = getResponseData(action.payload);

        if (membership) {
          updateMembershipInState(state, membership);
        }
      })

      .addCase(updateMembership.rejected, (state, action) => {
        if (
          !isCurrentAccountRequest(state, action) ||
          !isLatestRequest(state, action, "update")
        ) {
          return;
        }

        state.loading.update = false;
        state.requestIds.update = null;
        state.error.update = getErrorMessage(action.payload);
      })

      // -----------------------------------------------------------------------
      // Revoke Membership
      // -----------------------------------------------------------------------

      .addCase(revokeMembership.pending, (state, action) => {
        if (!isCurrentAccountRequest(state, action)) return;

        state.loading.revoke = true;
        state.error.revoke = null;
        state.requestIds.revoke = action.meta.requestId;
      })

      .addCase(revokeMembership.fulfilled, (state, action) => {
        if (
          !isCurrentAccountRequest(state, action) ||
          !isLatestRequest(state, action, "revoke")
        ) {
          return;
        }

        state.loading.revoke = false;
        state.requestIds.revoke = null;

        const revokedMembership = getResponseData(action.payload);
        const revokedMembershipId = getMembershipId(revokedMembership);

        if (!revokedMembershipId) return;

        state.memberships = state.memberships.filter(
          (membership) => getMembershipId(membership) !== revokedMembershipId,
        );

        if (getMembershipId(state.selectedMembership) === revokedMembershipId) {
          state.selectedMembership = null;
        }

        state.pagination.total = Math.max(0, state.pagination.total - 1);
      })

      .addCase(revokeMembership.rejected, (state, action) => {
        if (
          !isCurrentAccountRequest(state, action) ||
          !isLatestRequest(state, action, "revoke")
        ) {
          return;
        }

        state.loading.revoke = false;
        state.requestIds.revoke = null;
        state.error.revoke = getErrorMessage(action.payload);
      });
  },
});

// -----------------------------------------------------------------------------
// Actions & Reducer
// -----------------------------------------------------------------------------

export const {
  setMembershipAccountId,
  clearMembershipErrors,
  clearMembershipError,
  clearSearchedUser,
  clearSelectedMembership,
  resetAccountMembershipState,
} = accountMembershipSlice.actions;

export default accountMembershipSlice.reducer;
