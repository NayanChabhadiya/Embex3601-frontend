import { createSlice } from "@reduxjs/toolkit";

import {
  getMyMemberships,
  getAccountMemberships,
  getManagementContext,
  findEligibleCustomerByEmail,
  createMembership,
  updateMembershipRole,
  updateMembershipStatus,
  revokeMembership,
} from "./account-membership.thunks.js";

// -----------------------------------------------------------------------------
// Helpers
// -----------------------------------------------------------------------------

const getErrorMessage = (error, fallback) => {
  if (typeof error === "string") {
    return error;
  }

  if (typeof error?.message === "string") {
    return error.message;
  }

  if (typeof error?.error === "string") {
    return error.error;
  }

  if (typeof error?.details === "string") {
    return error.details;
  }

  if (Array.isArray(error?.details)) {
    return (
      error.details
        .map((item) => item?.message || item)
        .filter(Boolean)
        .join(", ") || fallback
    );
  }

  return fallback;
};

const getResponseData = (payload) => {
  return (
    payload?.data?.memberships ||
    payload?.memberships ||
    payload?.data ||
    payload ||
    []
  );
};

const getResponseEntity = (payload) => {
  return (
    payload?.data?.membership ||
    payload?.membership ||
    payload?.data ||
    payload ||
    null
  );
};

const getManagementContextData = (payload) => {
  return payload?.data?.data || payload?.data || payload || null;
};

const upsertMembership = (memberships, membership) => {
  if (!membership?._id) {
    return;
  }

  const index = memberships.findIndex(
    (item) => String(item._id) === String(membership._id),
  );

  if (index !== -1) {
    memberships[index] = membership;
  } else {
    memberships.unshift(membership);
  }
};

// -----------------------------------------------------------------------------
// Initial State
// -----------------------------------------------------------------------------

const initialState = {
  memberships: [],
  myMemberships: [],
  roles: [],
  permissions: [],
  access: {
    canRead: false,
    canCreate: false,
    canUpdate: false,
    canDelete: false,
  },
  managementContext: null,
  currentMembership: null,

  activeAccountId: null,

  eligibleCustomer: null,
  customerLookupLoading: false,
  rolesLoading: false,

  loading: false,
  submitting: false,

  error: null,
};

// -----------------------------------------------------------------------------
// Account Membership Slice
// -----------------------------------------------------------------------------

const accountMembershipSlice = createSlice({
  name: "accountMembership",

  initialState,

  reducers: {
    // -------------------------------------------------------------------------
    // Set Current Membership
    // -------------------------------------------------------------------------

    setCurrentMembership: (state, action) => {
      state.currentMembership = action.payload || null;
    },

    // -------------------------------------------------------------------------
    // Clear Eligible Customer
    // -------------------------------------------------------------------------

    clearEligibleCustomer: (state) => {
      state.eligibleCustomer = null;
      state.customerLookupLoading = false;
    },

    // -------------------------------------------------------------------------
    // Clear Membership State
    // -------------------------------------------------------------------------

    clearAccountMembershipState: () => initialState,

    // -------------------------------------------------------------------------
    // Clear Membership Error
    // -------------------------------------------------------------------------

    clearAccountMembershipError: (state) => {
      state.error = null;
    },
  },

  extraReducers: (builder) => {
    // =========================================================================
    // Get My Memberships
    // =========================================================================

    builder
      .addCase(getMyMemberships.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(getMyMemberships.fulfilled, (state, action) => {
        state.loading = false;
        state.error = null;

        const memberships = getResponseData(action.payload);

        state.myMemberships = Array.isArray(memberships) ? memberships : [];
      })
      .addCase(getMyMemberships.rejected, (state, action) => {
        state.loading = false;
        state.error = getErrorMessage(
          action.payload,
          "Failed to fetch memberships.",
        );
      });

    // =========================================================================
    // Get Account Memberships
    // =========================================================================

    builder
      .addCase(getAccountMemberships.pending, (state, action) => {
        const accountId = action.meta.arg;

        if (state.activeAccountId !== accountId) {
          state.memberships = [];
          state.roles = [];
          state.permissions = [];
          state.access = initialState.access;
          state.managementContext = null;
          state.currentMembership = null;
          state.eligibleCustomer = null;
          state.activeAccountId = accountId;
        }

        state.loading = true;
        state.error = null;
      })
      .addCase(getAccountMemberships.fulfilled, (state, action) => {
        if (state.activeAccountId !== action.meta.arg) {
          return;
        }

        state.loading = false;
        state.error = null;

        const memberships = getResponseData(action.payload);

        state.memberships = Array.isArray(memberships) ? memberships : [];
      })
      .addCase(getAccountMemberships.rejected, (state, action) => {
        if (state.activeAccountId !== action.meta.arg) {
          return;
        }

        state.loading = false;
        state.error = getErrorMessage(
          action.payload,
          "Failed to fetch account memberships.",
        );
      });

    // =========================================================================
    // Get Membership Management Context
    // =========================================================================

    builder
      .addCase(getManagementContext.pending, (state, action) => {
        const accountId = action.meta.arg;

        if (state.activeAccountId !== accountId) {
          state.memberships = [];
          state.roles = [];
          state.permissions = [];
          state.access = initialState.access;
          state.managementContext = null;
          state.currentMembership = null;
          state.eligibleCustomer = null;
          state.activeAccountId = accountId;
        }

        state.rolesLoading = true;
        state.error = null;
      })
      .addCase(getManagementContext.fulfilled, (state, action) => {
        if (state.activeAccountId !== action.meta.arg) {
          return;
        }

        state.rolesLoading = false;
        state.error = null;

        const context = getManagementContextData(action.payload);

        state.managementContext = context;
        state.roles = Array.isArray(context?.roles) ? context.roles : [];
        state.permissions = Array.isArray(context?.permissions)
          ? context.permissions
          : [];

        state.access = {
          canRead: context?.access?.canRead === true,
          canCreate: context?.access?.canCreate === true,
          canUpdate: context?.access?.canUpdate === true,
          canDelete: context?.access?.canDelete === true,
        };
      })
      .addCase(getManagementContext.rejected, (state, action) => {
        if (state.activeAccountId !== action.meta.arg) {
          return;
        }

        state.rolesLoading = false;
        state.roles = [];
        state.permissions = [];
        state.access = initialState.access;
        state.managementContext = null;
        state.error = getErrorMessage(
          action.payload,
          "Failed to fetch membership management context.",
        );
      });

    // =========================================================================
    // Find Eligible Customer By Email
    // =========================================================================

    builder
      .addCase(findEligibleCustomerByEmail.pending, (state) => {
        state.customerLookupLoading = true;
        state.eligibleCustomer = null;
        state.error = null;
      })
      .addCase(findEligibleCustomerByEmail.fulfilled, (state, action) => {
        state.customerLookupLoading = false;
        state.error = null;

        state.eligibleCustomer =
          action.payload?.data?.data ||
          action.payload?.data ||
          action.payload ||
          null;
      })
      .addCase(findEligibleCustomerByEmail.rejected, (state, action) => {
        state.customerLookupLoading = false;
        state.eligibleCustomer = null;
        state.error = getErrorMessage(
          action.payload,
          "Failed to find eligible customer.",
        );
      });

    // =========================================================================
    // Create Membership
    // =========================================================================

    builder
      .addCase(createMembership.pending, (state) => {
        state.submitting = true;
        state.error = null;
      })
      .addCase(createMembership.fulfilled, (state, action) => {
        state.submitting = false;
        state.error = null;

        const membership = getResponseEntity(action.payload);

        // Also handles reactivation of an existing revoked membership.
        upsertMembership(state.memberships, membership);
      })
      .addCase(createMembership.rejected, (state, action) => {
        state.submitting = false;
        state.error = getErrorMessage(
          action.payload,
          "Failed to create membership.",
        );
      });

    // =========================================================================
    // Update Membership Role
    // =========================================================================

    builder
      .addCase(updateMembershipRole.pending, (state) => {
        state.submitting = true;
        state.error = null;
      })
      .addCase(updateMembershipRole.fulfilled, (state, action) => {
        state.submitting = false;
        state.error = null;

        const membership = getResponseEntity(action.payload);

        if (membership?._id) {
          upsertMembership(state.memberships, membership);

          if (String(state.currentMembership?._id) === String(membership._id)) {
            state.currentMembership = membership;
          }
        }
      })
      .addCase(updateMembershipRole.rejected, (state, action) => {
        state.submitting = false;
        state.error = getErrorMessage(
          action.payload,
          "Failed to update membership role.",
        );
      });

    // =========================================================================
    // Update Membership Status
    // =========================================================================

    builder
      .addCase(updateMembershipStatus.pending, (state) => {
        state.submitting = true;
        state.error = null;
      })
      .addCase(updateMembershipStatus.fulfilled, (state, action) => {
        state.submitting = false;
        state.error = null;

        const membership = getResponseEntity(action.payload);

        if (membership?._id) {
          upsertMembership(state.memberships, membership);

          if (String(state.currentMembership?._id) === String(membership._id)) {
            state.currentMembership = membership;
          }
        }
      })
      .addCase(updateMembershipStatus.rejected, (state, action) => {
        state.submitting = false;
        state.error = getErrorMessage(
          action.payload,
          "Failed to update membership status.",
        );
      });

    // =========================================================================
    // Revoke Membership
    // =========================================================================

    builder
      .addCase(revokeMembership.pending, (state) => {
        state.submitting = true;
        state.error = null;
      })
      .addCase(revokeMembership.fulfilled, (state, action) => {
        state.submitting = false;
        state.error = null;

        const membership = getResponseEntity(action.payload);

        if (membership?._id) {
          upsertMembership(state.memberships, membership);

          if (String(state.currentMembership?._id) === String(membership._id)) {
            state.currentMembership = membership;
          }
        }
      })
      .addCase(revokeMembership.rejected, (state, action) => {
        state.submitting = false;
        state.error = getErrorMessage(
          action.payload,
          "Failed to revoke membership.",
        );
      });
  },
});

// -----------------------------------------------------------------------------
// Actions
// -----------------------------------------------------------------------------

export const {
  setCurrentMembership,
  clearEligibleCustomer,
  clearAccountMembershipState,
  clearAccountMembershipError,
} = accountMembershipSlice.actions;

// -----------------------------------------------------------------------------
// Reducer
// -----------------------------------------------------------------------------

export default accountMembershipSlice.reducer;
