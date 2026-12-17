import { createSlice } from "@reduxjs/toolkit";

import {
  createSubscriptionRequest,
  fetchSubscriptionRequests,
  getSubscriptionRequestById,
  fetchAdminSubscriptionRequests,
  approveSubscriptionRequest,
  rejectSubscriptionRequest,
} from "./subscription-request.thunks.js";

// -----------------------------------------------------------------------------
// Initial State
// -----------------------------------------------------------------------------

const initialState = {
  subscriptionRequests: [],
  adminSubscriptionRequests: [],
  selectedSubscriptionRequest: null,

  pagination: {
    customer: {
      page: 1,
      limit: 10,
      total: 0,
      totalPages: 0,
      hasNextPage: false,
      hasPreviousPage: false,
    },

    admin: {
      page: 1,
      limit: 10,
      total: 0,
      totalPages: 0,
      hasNextPage: false,
      hasPreviousPage: false,
    },
  },

  loading: {
    create: false,
    list: false,
    details: false,
    adminList: false,
    approve: false,
    reject: false,
  },

  error: {
    create: null,
    list: null,
    details: null,
    adminList: null,
    approve: null,
    reject: null,
  },
};

// -----------------------------------------------------------------------------
// Helpers
// -----------------------------------------------------------------------------

const getErrorMessage = (error) =>
  error?.message || "Something went wrong. Please try again.";

const getResponseData = (payload) => payload?.data ?? null;

const getRequestId = (request) => {
  const id = request?.id ?? request?._id ?? null;

  return id === null || id === undefined ? null : String(id);
};

const updateRequestInList = (requests, updatedRequest) => {
  if (!Array.isArray(requests) || !updatedRequest) return;

  const updatedRequestId = getRequestId(updatedRequest);

  if (!updatedRequestId) return;

  const index = requests.findIndex(
    (request) => getRequestId(request) === updatedRequestId,
  );

  if (index !== -1) {
    requests[index] = {
      ...requests[index],
      ...updatedRequest,
    };
  }
};

const updateRequestInState = (state, updatedRequest) => {
  if (!updatedRequest) return;

  updateRequestInList(state.subscriptionRequests, updatedRequest);
  updateRequestInList(state.adminSubscriptionRequests, updatedRequest);

  if (
    getRequestId(state.selectedSubscriptionRequest) ===
    getRequestId(updatedRequest)
  ) {
    state.selectedSubscriptionRequest = {
      ...state.selectedSubscriptionRequest,
      ...updatedRequest,
    };
  }
};

// -----------------------------------------------------------------------------
// Subscription Request Slice
// -----------------------------------------------------------------------------

const subscriptionRequestSlice = createSlice({
  name: "subscriptionRequest",
  initialState,

  reducers: {
    clearSubscriptionRequestErrors: (state) => {
      Object.keys(state.error).forEach((key) => {
        state.error[key] = null;
      });
    },

    clearSubscriptionRequestError: (state, action) => {
      const key = action.payload;

      if (Object.hasOwn(state.error, key)) {
        state.error[key] = null;
      }
    },

    clearSelectedSubscriptionRequest: (state) => {
      state.selectedSubscriptionRequest = null;
    },

    resetSubscriptionRequestState: () => initialState,
  },

  extraReducers: (builder) => {
    builder

      // -----------------------------------------------------------------------
      // Create Subscription Request
      // -----------------------------------------------------------------------

      .addCase(createSubscriptionRequest.pending, (state) => {
        state.loading.create = true;
        state.error.create = null;
      })
      .addCase(createSubscriptionRequest.fulfilled, (state) => {
        state.loading.create = false;
      })
      .addCase(createSubscriptionRequest.rejected, (state, action) => {
        state.loading.create = false;
        state.error.create = getErrorMessage(action.payload);
      })

      // -----------------------------------------------------------------------
      // Get Customer Subscription Requests
      // -----------------------------------------------------------------------

      .addCase(fetchSubscriptionRequests.pending, (state) => {
        state.loading.list = true;
        state.error.list = null;
      })
      .addCase(fetchSubscriptionRequests.fulfilled, (state, action) => {
        state.loading.list = false;

        state.subscriptionRequests = Array.isArray(action.payload?.data)
          ? action.payload.data
          : [];

        state.pagination.customer = {
          ...state.pagination.customer,
          ...(action.payload?.meta || {}),
        };
      })
      .addCase(fetchSubscriptionRequests.rejected, (state, action) => {
        state.loading.list = false;
        state.error.list = getErrorMessage(action.payload);
      })

      // -----------------------------------------------------------------------
      // Get Subscription Request By ID
      // -----------------------------------------------------------------------

      .addCase(getSubscriptionRequestById.pending, (state) => {
        state.loading.details = true;
        state.error.details = null;
      })
      .addCase(getSubscriptionRequestById.fulfilled, (state, action) => {
        state.loading.details = false;

        state.selectedSubscriptionRequest = getResponseData(action.payload);
      })
      .addCase(getSubscriptionRequestById.rejected, (state, action) => {
        state.loading.details = false;
        state.error.details = getErrorMessage(action.payload);
      })

      // -----------------------------------------------------------------------
      // Get Admin Subscription Requests
      // -----------------------------------------------------------------------

      .addCase(fetchAdminSubscriptionRequests.pending, (state) => {
        state.loading.adminList = true;
        state.error.adminList = null;
      })
      .addCase(fetchAdminSubscriptionRequests.fulfilled, (state, action) => {
        state.loading.adminList = false;

        state.adminSubscriptionRequests = Array.isArray(action.payload?.data)
          ? action.payload.data
          : [];

        state.pagination.admin = {
          ...state.pagination.admin,
          ...(action.payload?.meta || {}),
        };
      })
      .addCase(fetchAdminSubscriptionRequests.rejected, (state, action) => {
        state.loading.adminList = false;
        state.error.adminList = getErrorMessage(action.payload);
      })

      // -----------------------------------------------------------------------
      // Approve Subscription Request
      // -----------------------------------------------------------------------

      .addCase(approveSubscriptionRequest.pending, (state) => {
        state.loading.approve = true;
        state.error.approve = null;
      })
      .addCase(approveSubscriptionRequest.fulfilled, (state, action) => {
        state.loading.approve = false;

        const updatedRequest = getResponseData(action.payload);

        if (updatedRequest) {
          updateRequestInState(state, updatedRequest);
        }
      })
      .addCase(approveSubscriptionRequest.rejected, (state, action) => {
        state.loading.approve = false;
        state.error.approve = getErrorMessage(action.payload);
      })

      // -----------------------------------------------------------------------
      // Reject Subscription Request
      // -----------------------------------------------------------------------

      .addCase(rejectSubscriptionRequest.pending, (state) => {
        state.loading.reject = true;
        state.error.reject = null;
      })
      .addCase(rejectSubscriptionRequest.fulfilled, (state, action) => {
        state.loading.reject = false;

        const updatedRequest = getResponseData(action.payload);

        if (updatedRequest) {
          updateRequestInState(state, updatedRequest);
        }
      })
      .addCase(rejectSubscriptionRequest.rejected, (state, action) => {
        state.loading.reject = false;
        state.error.reject = getErrorMessage(action.payload);
      });
  },
});

// -----------------------------------------------------------------------------
// Actions & Reducer
// -----------------------------------------------------------------------------

export const {
  clearSubscriptionRequestErrors,
  clearSubscriptionRequestError,
  clearSelectedSubscriptionRequest,
  resetSubscriptionRequestState,
} = subscriptionRequestSlice.actions;

export default subscriptionRequestSlice.reducer;
