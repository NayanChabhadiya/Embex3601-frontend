import { createAsyncThunk } from "@reduxjs/toolkit";
import planFeatureService from "../services/plan-feature.service.js";

// -----------------------------------------------------------------------------
// Plan Feature Thunks
// -----------------------------------------------------------------------------

// Create Plan Feature
export const createPlanFeature = createAsyncThunk(
  "planFeature/createPlanFeature",
  async (payload, { rejectWithValue }) => {
    try {
      return await planFeatureService.createPlanFeature(payload);
    } catch (error) {
      return rejectWithValue(
        error.response?.data || {
          message: "Failed to create plan feature.",
        },
      );
    }
  },
);

// Get All Plan Features
export const getPlanFeatures = createAsyncThunk(
  "planFeature/getPlanFeatures",
  async (params = {}, { rejectWithValue }) => {
    try {
      return await planFeatureService.getPlanFeatures(params);
    } catch (error) {
      return rejectWithValue(
        error.response?.data || {
          message: "Failed to fetch plan features.",
        },
      );
    }
  },
);

// Get Plan Feature By ID
export const getPlanFeatureById = createAsyncThunk(
  "planFeature/getPlanFeatureById",
  async (planFeatureId, { rejectWithValue }) => {
    try {
      return await planFeatureService.getPlanFeatureById(planFeatureId);
    } catch (error) {
      return rejectWithValue(
        error.response?.data || {
          message: "Failed to fetch plan feature.",
        },
      );
    }
  },
);

// Update Plan Feature
export const updatePlanFeature = createAsyncThunk(
  "planFeature/updatePlanFeature",
  async ({ planFeatureId, payload }, { rejectWithValue }) => {
    try {
      return await planFeatureService.updatePlanFeature(planFeatureId, payload);
    } catch (error) {
      return rejectWithValue(
        error.response?.data || {
          message: "Failed to update plan feature.",
        },
      );
    }
  },
);

// Delete Plan Feature
export const deletePlanFeature = createAsyncThunk(
  "planFeature/deletePlanFeature",
  async (planFeatureId, { rejectWithValue }) => {
    try {
      return await planFeatureService.deletePlanFeature(planFeatureId);
    } catch (error) {
      return rejectWithValue(
        error.response?.data || {
          message: "Failed to delete plan feature.",
        },
      );
    }
  },
);

// Enable Plan Feature
export const enablePlanFeature = createAsyncThunk(
  "planFeature/enablePlanFeature",
  async (planFeatureId, { rejectWithValue }) => {
    try {
      return await planFeatureService.enablePlanFeature(planFeatureId);
    } catch (error) {
      return rejectWithValue(
        error.response?.data || {
          message: "Failed to enable plan feature.",
        },
      );
    }
  },
);

// Disable Plan Feature
export const disablePlanFeature = createAsyncThunk(
  "planFeature/disablePlanFeature",
  async (planFeatureId, { rejectWithValue }) => {
    try {
      return await planFeatureService.disablePlanFeature(planFeatureId);
    } catch (error) {
      return rejectWithValue(
        error.response?.data || {
          message: "Failed to disable plan feature.",
        },
      );
    }
  },
);
