import { createAsyncThunk } from "@reduxjs/toolkit";

import featureService from "../services/feature.service.js";

// -----------------------------------------------------------------------------
// Feature Thunks
// -----------------------------------------------------------------------------

// Create Feature
export const createFeature = createAsyncThunk(
  "feature/createFeature",
  async (payload, { rejectWithValue }) => {
    try {
      return await featureService.createFeature(payload);
    } catch (error) {
      return rejectWithValue(
        error?.response?.data || error?.message || "Failed to create feature.",
      );
    }
  },
);

// Get All Features
export const getFeatures = createAsyncThunk(
  "feature/getFeatures",
  async (params = {}, { rejectWithValue }) => {
    try {
      return await featureService.getFeatures(params);
    } catch (error) {
      return rejectWithValue(
        error?.response?.data || error?.message || "Failed to fetch features.",
      );
    }
  },
);

// Get Feature By ID
export const getFeatureById = createAsyncThunk(
  "feature/getFeatureById",
  async (featureId, { rejectWithValue }) => {
    try {
      return await featureService.getFeatureById(featureId);
    } catch (error) {
      return rejectWithValue(
        error?.response?.data || error?.message || "Failed to fetch feature.",
      );
    }
  },
);

// Update Feature
export const updateFeature = createAsyncThunk(
  "feature/updateFeature",
  async ({ featureId, payload }, { rejectWithValue }) => {
    try {
      return await featureService.updateFeature(featureId, payload);
    } catch (error) {
      return rejectWithValue(
        error?.response?.data || error?.message || "Failed to update feature.",
      );
    }
  },
);

// Update Feature Status
export const updateFeatureStatus = createAsyncThunk(
  "feature/updateFeatureStatus",
  async ({ featureId, status }, { rejectWithValue }) => {
    try {
      return await featureService.updateFeatureStatus(featureId, status);
    } catch (error) {
      return rejectWithValue(
        error?.response?.data ||
          error?.message ||
          "Failed to update feature status.",
      );
    }
  },
);

// Delete Feature
export const deleteFeature = createAsyncThunk(
  "feature/deleteFeature",
  async (featureId, { rejectWithValue }) => {
    try {
      return await featureService.deleteFeature(featureId);
    } catch (error) {
      return rejectWithValue(
        error?.response?.data || error?.message || "Failed to delete feature.",
      );
    }
  },
);
