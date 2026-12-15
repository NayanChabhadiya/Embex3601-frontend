import { createAsyncThunk } from "@reduxjs/toolkit";
import customerSubscriptionService from "../services/customer-subscription.service.js";

// -----------------------------------------------------------------------------
// Customer Subscription Thunks
// -----------------------------------------------------------------------------

// Create Customer Subscription
export const createCustomerSubscription = createAsyncThunk(
  "customerSubscription/createCustomerSubscription",
  async (payload, { rejectWithValue }) => {
    try {
      return await customerSubscriptionService.createCustomerSubscription(
        payload,
      );
    } catch (error) {
      return rejectWithValue(
        error.response?.data || {
          message: "Failed to create customer subscription.",
        },
      );
    }
  },
);

// Get All Customer Subscriptions
export const fetchCustomerSubscriptions = createAsyncThunk(
  "customerSubscription/fetchCustomerSubscriptions",
  async (params = {}, { rejectWithValue }) => {
    try {
      return await customerSubscriptionService.getCustomerSubscriptions(params);
    } catch (error) {
      return rejectWithValue(
        error.response?.data || {
          message: "Failed to fetch customer subscriptions.",
        },
      );
    }
  },
);

// Get Customer Subscription By ID
export const getCustomerSubscriptionById = createAsyncThunk(
  "customerSubscription/getCustomerSubscriptionById",
  async (subscriptionId, { rejectWithValue }) => {
    try {
      return await customerSubscriptionService.getCustomerSubscriptionById(
        subscriptionId,
      );
    } catch (error) {
      return rejectWithValue(
        error.response?.data || {
          message: "Failed to fetch customer subscription.",
        },
      );
    }
  },
);

// Activate Customer Subscription (Platform Admin)
export const activateCustomerSubscription = createAsyncThunk(
  "customerSubscription/activateCustomerSubscription",
  async ({ subscriptionId, payload = {} }, { rejectWithValue }) => {
    try {
      return await customerSubscriptionService.activateCustomerSubscription(
        subscriptionId,
        payload,
      );
    } catch (error) {
      return rejectWithValue(
        error.response?.data || {
          message: "Failed to activate customer subscription.",
        },
      );
    }
  },
);

// Cancel Customer Subscription
export const cancelCustomerSubscription = createAsyncThunk(
  "customerSubscription/cancelCustomerSubscription",
  async ({ subscriptionId, payload = {} }, { rejectWithValue }) => {
    try {
      return await customerSubscriptionService.cancelCustomerSubscription(
        subscriptionId,
        payload,
      );
    } catch (error) {
      return rejectWithValue(
        error.response?.data || {
          message: "Failed to cancel customer subscription.",
        },
      );
    }
  },
);

// Suspend Customer Subscription (Platform Admin)
export const suspendCustomerSubscription = createAsyncThunk(
  "customerSubscription/suspendCustomerSubscription",
  async ({ subscriptionId, payload = {} }, { rejectWithValue }) => {
    try {
      return await customerSubscriptionService.suspendCustomerSubscription(
        subscriptionId,
        payload,
      );
    } catch (error) {
      return rejectWithValue(
        error.response?.data || {
          message: "Failed to suspend customer subscription.",
        },
      );
    }
  },
);
