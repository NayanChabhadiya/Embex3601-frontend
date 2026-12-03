import { createAsyncThunk } from "@reduxjs/toolkit";
import subscriptionPlanService from "../services/subscription-plan.service.js";

// -----------------------------------------------------------------------------
// Subscription Plan Thunks
// -----------------------------------------------------------------------------

// Create Subscription Plan
export const createSubscriptionPlan = createAsyncThunk(
  "subscriptionPlan/createSubscriptionPlan",
  async (payload, { rejectWithValue }) => {
    try {
      return await subscriptionPlanService.createSubscriptionPlan(payload);
    } catch (error) {
      return rejectWithValue(
        error.response?.data || {
          message: "Failed to create subscription plan.",
        },
      );
    }
  },
);

// Get All Subscription Plans
export const fetchSubscriptionPlans = createAsyncThunk(
  "subscriptionPlan/fetchSubscriptionPlans",
  async (params = {}, { rejectWithValue }) => {
    try {
      return await subscriptionPlanService.getSubscriptionPlans(params);
    } catch (error) {
      return rejectWithValue(
        error.response?.data || {
          message: "Failed to fetch subscription plans.",
        },
      );
    }
  },
);

// Get Available Subscription Plans (Customer)
export const fetchAvailableSubscriptionPlans = createAsyncThunk(
  "subscriptionPlan/fetchAvailableSubscriptionPlans",
  async (params = {}, { rejectWithValue }) => {
    try {
      return await subscriptionPlanService.getAvailableSubscriptionPlans(
        params,
      );
    } catch (error) {
      return rejectWithValue(
        error.response?.data || {
          message: "Failed to fetch available subscription plans.",
        },
      );
    }
  },
);

// Get Subscription Plan By ID
export const getSubscriptionPlanById = createAsyncThunk(
  "subscriptionPlan/getSubscriptionPlanById",
  async (planId, { rejectWithValue }) => {
    try {
      return await subscriptionPlanService.getSubscriptionPlanById(planId);
    } catch (error) {
      return rejectWithValue(
        error.response?.data || {
          message: "Failed to fetch subscription plan.",
        },
      );
    }
  },
);

// Update Subscription Plan
export const updateSubscriptionPlan = createAsyncThunk(
  "subscriptionPlan/updateSubscriptionPlan",
  async ({ planId, payload }, { rejectWithValue }) => {
    try {
      return await subscriptionPlanService.updateSubscriptionPlan(
        planId,
        payload,
      );
    } catch (error) {
      return rejectWithValue(
        error.response?.data || {
          message: "Failed to update subscription plan.",
        },
      );
    }
  },
);

// Delete Subscription Plan
export const deleteSubscriptionPlan = createAsyncThunk(
  "subscriptionPlan/deleteSubscriptionPlan",
  async (planId, { rejectWithValue }) => {
    try {
      return await subscriptionPlanService.deleteSubscriptionPlan(planId);
    } catch (error) {
      return rejectWithValue(
        error.response?.data || {
          message: "Failed to delete subscription plan.",
        },
      );
    }
  },
);

// Activate Subscription Plan
export const activateSubscriptionPlan = createAsyncThunk(
  "subscriptionPlan/activateSubscriptionPlan",
  async (planId, { rejectWithValue }) => {
    try {
      return await subscriptionPlanService.activateSubscriptionPlan(planId);
    } catch (error) {
      return rejectWithValue(
        error.response?.data || {
          message: "Failed to activate subscription plan.",
        },
      );
    }
  },
);

// Deactivate Subscription Plan
export const deactivateSubscriptionPlan = createAsyncThunk(
  "subscriptionPlan/deactivateSubscriptionPlan",
  async (planId, { rejectWithValue }) => {
    try {
      return await subscriptionPlanService.deactivateSubscriptionPlan(planId);
    } catch (error) {
      return rejectWithValue(
        error.response?.data || {
          message: "Failed to deactivate subscription plan.",
        },
      );
    }
  },
);
