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

const initialState = {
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
};

// -----------------------------------------------------------------------------
// Helpers
// -----------------------------------------------------------------------------

const getErrorMessage = (error) =>
  error?.message || "Something went wrong. Please try again.";

const getResponseData = (payload) => payload?.data ?? null;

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
  initialState,

  reducers: {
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

    clearSearchedUser: (state) => {
      state.searchedUser = null;
      state.error.searchUser = null;
    },

    clearSelectedMembership: (state) => {
      state.selectedMembership = null;
    },

    resetAccountMembershipState: () => initialState,
  },

  extraReducers: (builder) => {
    builder

      // -----------------------------------------------------------------------
      // Search Eligible Customer
      // -----------------------------------------------------------------------

      .addCase(searchEligibleCustomer.pending, (state) => {
        state.loading.searchUser = true;
        state.error.searchUser = null;
        state.searchedUser = null;
      })
      .addCase(searchEligibleCustomer.fulfilled, (state, action) => {
        state.loading.searchUser = false;
        state.searchedUser = getResponseData(action.payload);
      })
      .addCase(searchEligibleCustomer.rejected, (state, action) => {
        state.loading.searchUser = false;
        state.error.searchUser = getErrorMessage(action.payload);
      })

      // -----------------------------------------------------------------------
      // Create Membership
      // -----------------------------------------------------------------------

      .addCase(createMembership.pending, (state) => {
        state.loading.create = true;
        state.error.create = null;
      })
      .addCase(createMembership.fulfilled, (state, action) => {
        state.loading.create = false;

        const membership = getResponseData(action.payload);

        if (membership) {
          state.memberships.unshift(membership);
          state.pagination.total += 1;
          state.selectedMembership = membership;
          state.searchedUser = null;
        }
      })
      .addCase(createMembership.rejected, (state, action) => {
        state.loading.create = false;
        state.error.create = getErrorMessage(action.payload);
      })

      // -----------------------------------------------------------------------
      // Fetch All Memberships
      // -----------------------------------------------------------------------

      .addCase(fetchMemberships.pending, (state) => {
        state.loading.list = true;
        state.error.list = null;
      })
      .addCase(fetchMemberships.fulfilled, (state, action) => {
        state.loading.list = false;

        state.memberships = getResponseData(action.payload) || [];

        state.pagination = {
          ...state.pagination,
          ...(action.payload?.meta || {}),
        };
      })
      .addCase(fetchMemberships.rejected, (state, action) => {
        state.loading.list = false;
        state.error.list = getErrorMessage(action.payload);
      })

      // -----------------------------------------------------------------------
      // Get Membership By ID
      // -----------------------------------------------------------------------

      .addCase(getMembershipById.pending, (state) => {
        state.loading.details = true;
        state.error.details = null;
      })
      .addCase(getMembershipById.fulfilled, (state, action) => {
        state.loading.details = false;

        state.selectedMembership = getResponseData(action.payload);
      })
      .addCase(getMembershipById.rejected, (state, action) => {
        state.loading.details = false;
        state.error.details = getErrorMessage(action.payload);
      })

      // -----------------------------------------------------------------------
      // Update Membership
      // -----------------------------------------------------------------------

      .addCase(updateMembership.pending, (state) => {
        state.loading.update = true;
        state.error.update = null;
      })
      .addCase(updateMembership.fulfilled, (state, action) => {
        state.loading.update = false;

        const membership = getResponseData(action.payload);

        if (membership) {
          updateMembershipInState(state, membership);
        }
      })
      .addCase(updateMembership.rejected, (state, action) => {
        state.loading.update = false;
        state.error.update = getErrorMessage(action.payload);
      })

      // -----------------------------------------------------------------------
      // Revoke Membership
      // -----------------------------------------------------------------------

      .addCase(revokeMembership.pending, (state) => {
        state.loading.revoke = true;
        state.error.revoke = null;
      })
      .addCase(revokeMembership.fulfilled, (state, action) => {
        state.loading.revoke = false;

        const revokedMembership = getResponseData(action.payload);
        const revokedMembershipId = getMembershipId(revokedMembership);

        if (revokedMembershipId) {
          state.memberships = state.memberships.filter(
            (membership) => getMembershipId(membership) !== revokedMembershipId,
          );

          if (
            getMembershipId(state.selectedMembership) === revokedMembershipId
          ) {
            state.selectedMembership = null;
          }

          state.pagination.total = Math.max(0, state.pagination.total - 1);
        }
      })
      .addCase(revokeMembership.rejected, (state, action) => {
        state.loading.revoke = false;
        state.error.revoke = getErrorMessage(action.payload);
      });
  },
});

// -----------------------------------------------------------------------------
// Actions & Reducer
// -----------------------------------------------------------------------------

export const {
  clearMembershipErrors,
  clearMembershipError,
  clearSearchedUser,
  clearSelectedMembership,
  resetAccountMembershipState,
} = accountMembershipSlice.actions;

export default accountMembershipSlice.reducer;
