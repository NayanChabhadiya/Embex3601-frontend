import { createAsyncThunk } from "@reduxjs/toolkit";
import subscriptionRequestService from "../services/subscription-request.service.js";

// -----------------------------------------------------------------------------
// Subscription Request Thunks
// -----------------------------------------------------------------------------

// Create Subscription Request (Customer)
export const createSubscriptionRequest = createAsyncThunk(
  "subscriptionRequest/createSubscriptionRequest",
  async (payload, { rejectWithValue }) => {
    try {
      return await subscriptionRequestService.createSubscriptionRequest(
        payload,
      );
    } catch (error) {
      return rejectWithValue(
        error.response?.data || {
          message: "Failed to create subscription request.",
        },
      );
    }
  },
);

// Get All Subscription Requests (Customer)
export const fetchSubscriptionRequests = createAsyncThunk(
  "subscriptionRequest/fetchSubscriptionRequests",
  async (params = {}, { rejectWithValue }) => {
    try {
      return await subscriptionRequestService.getSubscriptionRequests(params);
    } catch (error) {
      return rejectWithValue(
        error.response?.data || {
          message: "Failed to fetch subscription requests.",
        },
      );
    }
  },
);

// Get Subscription Request By ID
export const getSubscriptionRequestById = createAsyncThunk(
  "subscriptionRequest/getSubscriptionRequestById",
  async (requestId, { rejectWithValue }) => {
    try {
      return await subscriptionRequestService.getSubscriptionRequestById(
        requestId,
      );
    } catch (error) {
      return rejectWithValue(
        error.response?.data || {
          message: "Failed to fetch subscription request.",
        },
      );
    }
  },
);

// Get All Subscription Requests (Platform Admin)
export const fetchAdminSubscriptionRequests = createAsyncThunk(
  "subscriptionRequest/fetchAdminSubscriptionRequests",
  async (params = {}, { rejectWithValue }) => {
    try {
      return await subscriptionRequestService.getAdminSubscriptionRequests(
        params,
      );
    } catch (error) {
      return rejectWithValue(
        error.response?.data || {
          message: "Failed to fetch admin subscription requests.",
        },
      );
    }
  },
);

// Approve Subscription Request (Platform Admin)
export const approveSubscriptionRequest = createAsyncThunk(
  "subscriptionRequest/approveSubscriptionRequest",
  async ({ requestId, payload = {} }, { rejectWithValue }) => {
    try {
      return await subscriptionRequestService.approveSubscriptionRequest(
        requestId,
        payload,
      );
    } catch (error) {
      return rejectWithValue(
        error.response?.data || {
          message: "Failed to approve subscription request.",
        },
      );
    }
  },
);

// Reject Subscription Request (Platform Admin)
export const rejectSubscriptionRequest = createAsyncThunk(
  "subscriptionRequest/rejectSubscriptionRequest",
  async ({ requestId, payload }, { rejectWithValue }) => {
    try {
      return await subscriptionRequestService.rejectSubscriptionRequest(
        requestId,
        payload,
      );
    } catch (error) {
      return rejectWithValue(
        error.response?.data || {
          message: "Failed to reject subscription request.",
        },
      );
    }
  },
);
