import { createSlice } from "@reduxjs/toolkit";

import {
  createSubscriptionPlan,
  fetchSubscriptionPlans,
  fetchAvailableSubscriptionPlans,
  getSubscriptionPlanById,
  updateSubscriptionPlan,
  deleteSubscriptionPlan,
  activateSubscriptionPlan,
  deactivateSubscriptionPlan,
} from "./subscription-plan.thunks.js";

// -----------------------------------------------------------------------------
// Initial State
// -----------------------------------------------------------------------------

const initialState = {
  subscriptionPlans: [],
  selectedSubscriptionPlan: null,

  // Customer Available Plans
  availableSubscriptionPlans: [],

  availablePlansPagination: {
    page: 1,
    limit: 10,
    total: 0,
    totalPages: 0,
    hasNextPage: false,
    hasPreviousPage: false,
  },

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
    availablePlans: false,
    create: false,
    details: false,
    update: false,
    delete: false,
    activate: false,
    deactivate: false,
  },

  error: {
    list: null,
    availablePlans: null,
    create: null,
    details: null,
    update: null,
    delete: null,
    activate: null,
    deactivate: null,
  },
};

// -----------------------------------------------------------------------------
// Helpers
// -----------------------------------------------------------------------------

const getErrorMessage = (error) =>
  error?.message || "Something went wrong. Please try again.";

const getResponseData = (payload) => payload?.data ?? null;

const getPlanId = (plan) => {
  const id = plan?.id ?? plan?._id ?? null;
  return id === null || id === undefined ? null : String(id);
};

const updatePlanInState = (state, updatedPlan) => {
  if (!updatedPlan) return;

  const updatedPlanId = getPlanId(updatedPlan);

  if (!updatedPlanId) return;

  const index = state.subscriptionPlans.findIndex(
    (plan) => getPlanId(plan) === updatedPlanId,
  );

  if (index !== -1) {
    state.subscriptionPlans[index] = {
      ...state.subscriptionPlans[index],
      ...updatedPlan,
    };
  }

  if (getPlanId(state.selectedSubscriptionPlan) === updatedPlanId) {
    state.selectedSubscriptionPlan = {
      ...state.selectedSubscriptionPlan,
      ...updatedPlan,
    };
  }
};

// -----------------------------------------------------------------------------
// Subscription Plan Slice
// -----------------------------------------------------------------------------

const subscriptionPlanSlice = createSlice({
  name: "subscriptionPlan",
  initialState,

  reducers: {
    clearSubscriptionPlanErrors: (state) => {
      Object.keys(state.error).forEach((key) => {
        state.error[key] = null;
      });
    },

    clearSubscriptionPlanError: (state, action) => {
      const key = action.payload;

      if (Object.hasOwn(state.error, key)) {
        state.error[key] = null;
      }
    },

    clearSelectedSubscriptionPlan: (state) => {
      state.selectedSubscriptionPlan = null;
    },

    resetSubscriptionPlanState: () => initialState,
  },

  extraReducers: (builder) => {
    builder

      // -----------------------------------------------------------------------
      // Create Subscription Plan
      // -----------------------------------------------------------------------

      .addCase(createSubscriptionPlan.pending, (state) => {
        state.loading.create = true;
        state.error.create = null;
      })
      .addCase(createSubscriptionPlan.fulfilled, (state, action) => {
        state.loading.create = false;

        const plan = getResponseData(action.payload);

        if (plan) {
          state.selectedSubscriptionPlan = plan;
        }
      })
      .addCase(createSubscriptionPlan.rejected, (state, action) => {
        state.loading.create = false;
        state.error.create = getErrorMessage(action.payload);
      })

      // -----------------------------------------------------------------------
      // Get All Subscription Plans
      // -----------------------------------------------------------------------

      .addCase(fetchSubscriptionPlans.pending, (state) => {
        state.loading.list = true;
        state.error.list = null;
      })
      .addCase(fetchSubscriptionPlans.fulfilled, (state, action) => {
        state.loading.list = false;

        state.subscriptionPlans = getResponseData(action.payload) || [];

        state.pagination = {
          ...state.pagination,
          ...(action.payload?.meta || {}),
        };
      })
      .addCase(fetchSubscriptionPlans.rejected, (state, action) => {
        state.loading.list = false;
        state.error.list = getErrorMessage(action.payload);
      })

      // -----------------------------------------------------------------------
      // Get Available Subscription Plans (Customer)
      // -----------------------------------------------------------------------

      .addCase(fetchAvailableSubscriptionPlans.pending, (state) => {
        state.loading.availablePlans = true;
        state.error.availablePlans = null;
      })
      .addCase(fetchAvailableSubscriptionPlans.fulfilled, (state, action) => {
        state.loading.availablePlans = false;

        state.availableSubscriptionPlans =
          getResponseData(action.payload) || [];

        state.availablePlansPagination = {
          ...state.availablePlansPagination,
          ...(action.payload?.meta || {}),
        };
      })
      .addCase(fetchAvailableSubscriptionPlans.rejected, (state, action) => {
        state.loading.availablePlans = false;
        state.error.availablePlans = getErrorMessage(action.payload);
      })

      // -----------------------------------------------------------------------
      // Get Subscription Plan By ID
      // -----------------------------------------------------------------------

      .addCase(getSubscriptionPlanById.pending, (state) => {
        state.loading.details = true;
        state.error.details = null;
      })
      .addCase(getSubscriptionPlanById.fulfilled, (state, action) => {
        state.loading.details = false;

        state.selectedSubscriptionPlan = getResponseData(action.payload);
      })
      .addCase(getSubscriptionPlanById.rejected, (state, action) => {
        state.loading.details = false;
        state.error.details = getErrorMessage(action.payload);
      })

      // -----------------------------------------------------------------------
      // Update Subscription Plan
      // -----------------------------------------------------------------------

      .addCase(updateSubscriptionPlan.pending, (state) => {
        state.loading.update = true;
        state.error.update = null;
      })
      .addCase(updateSubscriptionPlan.fulfilled, (state, action) => {
        state.loading.update = false;

        const updatedPlan = getResponseData(action.payload);

        updatePlanInState(state, updatedPlan);
      })
      .addCase(updateSubscriptionPlan.rejected, (state, action) => {
        state.loading.update = false;
        state.error.update = getErrorMessage(action.payload);
      })

      // -----------------------------------------------------------------------
      // Delete Subscription Plan
      // -----------------------------------------------------------------------

      .addCase(deleteSubscriptionPlan.pending, (state) => {
        state.loading.delete = true;
        state.error.delete = null;
      })
      .addCase(deleteSubscriptionPlan.fulfilled, (state, action) => {
        state.loading.delete = false;

        const planId = action.meta.arg;

        const existingCount = state.subscriptionPlans.length;

        state.subscriptionPlans = state.subscriptionPlans.filter(
          (plan) => getPlanId(plan) !== String(planId),
        );

        if (state.subscriptionPlans.length < existingCount) {
          state.pagination.total = Math.max(0, state.pagination.total - 1);
        }

        if (getPlanId(state.selectedSubscriptionPlan) === String(planId)) {
          state.selectedSubscriptionPlan = null;
        }
      })
      .addCase(deleteSubscriptionPlan.rejected, (state, action) => {
        state.loading.delete = false;
        state.error.delete = getErrorMessage(action.payload);
      })

      // -----------------------------------------------------------------------
      // Activate Subscription Plan
      // -----------------------------------------------------------------------

      .addCase(activateSubscriptionPlan.pending, (state) => {
        state.loading.activate = true;
        state.error.activate = null;
      })
      .addCase(activateSubscriptionPlan.fulfilled, (state, action) => {
        state.loading.activate = false;

        const responsePlan = getResponseData(action.payload);

        if (responsePlan) {
          updatePlanInState(state, responsePlan);
        } else {
          updatePlanInState(state, {
            id: action.meta.arg,
            status: "ACTIVE",
          });
        }
      })
      .addCase(activateSubscriptionPlan.rejected, (state, action) => {
        state.loading.activate = false;
        state.error.activate = getErrorMessage(action.payload);
      })

      // -----------------------------------------------------------------------
      // Deactivate Subscription Plan
      // -----------------------------------------------------------------------

      .addCase(deactivateSubscriptionPlan.pending, (state) => {
        state.loading.deactivate = true;
        state.error.deactivate = null;
      })
      .addCase(deactivateSubscriptionPlan.fulfilled, (state, action) => {
        state.loading.deactivate = false;

        const responsePlan = getResponseData(action.payload);

        if (responsePlan) {
          updatePlanInState(state, responsePlan);
        } else {
          updatePlanInState(state, {
            id: action.meta.arg,
            status: "INACTIVE",
          });
        }
      })
      .addCase(deactivateSubscriptionPlan.rejected, (state, action) => {
        state.loading.deactivate = false;
        state.error.deactivate = getErrorMessage(action.payload);
      });
  },
});

// -----------------------------------------------------------------------------
// Actions & Reducer
// -----------------------------------------------------------------------------

export const {
  clearSubscriptionPlanErrors,
  clearSubscriptionPlanError,
  clearSelectedSubscriptionPlan,
  resetSubscriptionPlanState,
} = subscriptionPlanSlice.actions;

export default subscriptionPlanSlice.reducer;
