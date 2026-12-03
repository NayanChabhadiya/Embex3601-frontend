import { createSlice } from "@reduxjs/toolkit";

import {
  createCustomerSubscription,
  fetchCustomerSubscriptions,
  getCustomerSubscriptionById,
  deleteCustomerSubscription,
  activateCustomerSubscription,
  cancelCustomerSubscription,
  suspendCustomerSubscription,
} from "./customer-subscription.thunks.js";

// -----------------------------------------------------------------------------
// Initial State
// -----------------------------------------------------------------------------

const initialState = {
  customerSubscriptions: [],
  selectedCustomerSubscription: null,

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
    create: false,
    details: false,
    delete: false,
    activate: false,
    cancel: false,
    suspend: false,
  },

  error: {
    list: null,
    create: null,
    details: null,
    delete: null,
    activate: null,
    cancel: null,
    suspend: null,
  },
};

// -----------------------------------------------------------------------------
// Helpers
// -----------------------------------------------------------------------------

const getErrorMessage = (error) =>
  error?.message || "Something went wrong. Please try again.";

const getResponseData = (payload) => payload?.data ?? null;

const getSubscriptionId = (subscription) => {
  const id = subscription?.id ?? subscription?._id ?? null;

  return id === null || id === undefined ? null : String(id);
};

const updateSubscriptionInState = (state, updatedSubscription) => {
  if (!updatedSubscription) return;

  const updatedSubscriptionId = getSubscriptionId(updatedSubscription);

  if (!updatedSubscriptionId) return;

  const index = state.customerSubscriptions.findIndex(
    (subscription) => getSubscriptionId(subscription) === updatedSubscriptionId,
  );

  if (index !== -1) {
    state.customerSubscriptions[index] = {
      ...state.customerSubscriptions[index],
      ...updatedSubscription,
    };
  }

  if (
    getSubscriptionId(state.selectedCustomerSubscription) ===
    updatedSubscriptionId
  ) {
    state.selectedCustomerSubscription = {
      ...state.selectedCustomerSubscription,
      ...updatedSubscription,
    };
  }
};

// -----------------------------------------------------------------------------
// Customer Subscription Slice
// -----------------------------------------------------------------------------

const customerSubscriptionSlice = createSlice({
  name: "customerSubscription",
  initialState,

  reducers: {
    clearCustomerSubscriptionErrors: (state) => {
      Object.keys(state.error).forEach((key) => {
        state.error[key] = null;
      });
    },

    clearCustomerSubscriptionError: (state, action) => {
      const key = action.payload;

      if (Object.hasOwn(state.error, key)) {
        state.error[key] = null;
      }
    },

    clearSelectedCustomerSubscription: (state) => {
      state.selectedCustomerSubscription = null;
    },

    resetCustomerSubscriptionState: () => initialState,
  },

  extraReducers: (builder) => {
    builder

      // -----------------------------------------------------------------------
      // Create Customer Subscription
      // -----------------------------------------------------------------------

      .addCase(createCustomerSubscription.pending, (state) => {
        state.loading.create = true;
        state.error.create = null;
      })
      .addCase(createCustomerSubscription.fulfilled, (state, action) => {
        state.loading.create = false;

        const subscription = getResponseData(action.payload);

        if (subscription) {
          state.selectedCustomerSubscription = subscription;
        }
      })
      .addCase(createCustomerSubscription.rejected, (state, action) => {
        state.loading.create = false;
        state.error.create = getErrorMessage(action.payload);
      })

      // -----------------------------------------------------------------------
      // Get All Customer Subscriptions
      // -----------------------------------------------------------------------

      .addCase(fetchCustomerSubscriptions.pending, (state) => {
        state.loading.list = true;
        state.error.list = null;
      })
      .addCase(fetchCustomerSubscriptions.fulfilled, (state, action) => {
        state.loading.list = false;

        state.customerSubscriptions = getResponseData(action.payload) || [];

        state.pagination = {
          ...state.pagination,
          ...(action.payload?.meta || {}),
        };
      })
      .addCase(fetchCustomerSubscriptions.rejected, (state, action) => {
        state.loading.list = false;
        state.error.list = getErrorMessage(action.payload);
      })

      // -----------------------------------------------------------------------
      // Get Customer Subscription By ID
      // -----------------------------------------------------------------------

      .addCase(getCustomerSubscriptionById.pending, (state) => {
        state.loading.details = true;
        state.error.details = null;
      })
      .addCase(getCustomerSubscriptionById.fulfilled, (state, action) => {
        state.loading.details = false;

        state.selectedCustomerSubscription = getResponseData(action.payload);
      })
      .addCase(getCustomerSubscriptionById.rejected, (state, action) => {
        state.loading.details = false;
        state.error.details = getErrorMessage(action.payload);
      })

      // -----------------------------------------------------------------------
      // Delete Customer Subscription
      // -----------------------------------------------------------------------

      .addCase(deleteCustomerSubscription.pending, (state) => {
        state.loading.delete = true;
        state.error.delete = null;
      })
      .addCase(deleteCustomerSubscription.fulfilled, (state, action) => {
        state.loading.delete = false;

        const subscriptionId = String(action.meta.arg);

        const existingCount = state.customerSubscriptions.length;

        state.customerSubscriptions = state.customerSubscriptions.filter(
          (subscription) => getSubscriptionId(subscription) !== subscriptionId,
        );

        if (state.customerSubscriptions.length < existingCount) {
          state.pagination.total = Math.max(0, state.pagination.total - 1);
        }

        if (
          getSubscriptionId(state.selectedCustomerSubscription) ===
          subscriptionId
        ) {
          state.selectedCustomerSubscription = null;
        }
      })
      .addCase(deleteCustomerSubscription.rejected, (state, action) => {
        state.loading.delete = false;
        state.error.delete = getErrorMessage(action.payload);
      })

      // -----------------------------------------------------------------------
      // Activate Customer Subscription
      // -----------------------------------------------------------------------

      .addCase(activateCustomerSubscription.pending, (state) => {
        state.loading.activate = true;
        state.error.activate = null;
      })
      .addCase(activateCustomerSubscription.fulfilled, (state, action) => {
        state.loading.activate = false;

        const responseSubscription = getResponseData(action.payload);

        if (responseSubscription) {
          updateSubscriptionInState(state, responseSubscription);
        } else {
          updateSubscriptionInState(state, {
            id: action.meta.arg.subscriptionId,
            status: "ACTIVE",
          });
        }
      })
      .addCase(activateCustomerSubscription.rejected, (state, action) => {
        state.loading.activate = false;
        state.error.activate = getErrorMessage(action.payload);
      })

      // -----------------------------------------------------------------------
      // Cancel Customer Subscription
      // -----------------------------------------------------------------------

      .addCase(cancelCustomerSubscription.pending, (state) => {
        state.loading.cancel = true;
        state.error.cancel = null;
      })
      .addCase(cancelCustomerSubscription.fulfilled, (state, action) => {
        state.loading.cancel = false;

        const responseSubscription = getResponseData(action.payload);

        if (responseSubscription) {
          updateSubscriptionInState(state, responseSubscription);
        } else {
          updateSubscriptionInState(state, {
            id: action.meta.arg.subscriptionId,
            status: "CANCELLED",
          });
        }
      })
      .addCase(cancelCustomerSubscription.rejected, (state, action) => {
        state.loading.cancel = false;
        state.error.cancel = getErrorMessage(action.payload);
      })

      // -----------------------------------------------------------------------
      // Suspend Customer Subscription
      // -----------------------------------------------------------------------

      .addCase(suspendCustomerSubscription.pending, (state) => {
        state.loading.suspend = true;
        state.error.suspend = null;
      })
      .addCase(suspendCustomerSubscription.fulfilled, (state, action) => {
        state.loading.suspend = false;

        const responseSubscription = getResponseData(action.payload);

        if (responseSubscription) {
          updateSubscriptionInState(state, responseSubscription);
        } else {
          updateSubscriptionInState(state, {
            id: action.meta.arg.subscriptionId,
            status: "SUSPENDED",
          });
        }
      })
      .addCase(suspendCustomerSubscription.rejected, (state, action) => {
        state.loading.suspend = false;
        state.error.suspend = getErrorMessage(action.payload);
      });
  },
});

// -----------------------------------------------------------------------------
// Actions & Reducer
// -----------------------------------------------------------------------------

export const {
  clearCustomerSubscriptionErrors,
  clearCustomerSubscriptionError,
  clearSelectedCustomerSubscription,
  resetCustomerSubscriptionState,
} = customerSubscriptionSlice.actions;

export default customerSubscriptionSlice.reducer;
