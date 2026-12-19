import { createAsyncThunk } from "@reduxjs/toolkit";
import trialConfigurationService from "../services/trial-configuration.service.js";

// -----------------------------------------------------------------------------
// Trial Configuration Thunks
// -----------------------------------------------------------------------------

// Create Trial Configuration
export const createTrialConfiguration = createAsyncThunk(
  "trialConfiguration/createTrialConfiguration",
  async (payload, { rejectWithValue }) => {
    try {
      return await trialConfigurationService.createConfiguration(payload);
    } catch (error) {
      return rejectWithValue(
        error.response?.data || {
          message: "Failed to create trial configuration.",
        },
      );
    }
  },
);

// Get All Trial Configurations
export const fetchTrialConfigurations = createAsyncThunk(
  "trialConfiguration/fetchTrialConfigurations",
  async (params = {}, { rejectWithValue }) => {
    try {
      return await trialConfigurationService.getConfigurations(params);
    } catch (error) {
      return rejectWithValue(
        error.response?.data || {
          message: "Failed to fetch trial configurations.",
        },
      );
    }
  },
);

// Get Active Trial Configuration
export const fetchActiveTrialConfiguration = createAsyncThunk(
  "trialConfiguration/fetchActiveTrialConfiguration",
  async (_, { rejectWithValue }) => {
    try {
      return await trialConfigurationService.getActiveConfiguration();
    } catch (error) {
      return rejectWithValue(
        error.response?.data || {
          message: "Failed to fetch active trial configuration.",
        },
      );
    }
  },
);

// Get Default Trial Configuration
export const fetchDefaultTrialConfiguration = createAsyncThunk(
  "trialConfiguration/fetchDefaultTrialConfiguration",
  async (_, { rejectWithValue }) => {
    try {
      return await trialConfigurationService.getDefaultConfiguration();
    } catch (error) {
      return rejectWithValue(
        error.response?.data || {
          message: "Failed to fetch default trial configuration.",
        },
      );
    }
  },
);

// Get Trial Configuration By ID
export const getTrialConfigurationById = createAsyncThunk(
  "trialConfiguration/getTrialConfigurationById",
  async (configurationId, { rejectWithValue }) => {
    try {
      return await trialConfigurationService.getConfigurationById(
        configurationId,
      );
    } catch (error) {
      return rejectWithValue(
        error.response?.data || {
          message: "Failed to fetch trial configuration.",
        },
      );
    }
  },
);

// Update Trial Configuration
export const updateTrialConfiguration = createAsyncThunk(
  "trialConfiguration/updateTrialConfiguration",
  async ({ configurationId, payload }, { rejectWithValue }) => {
    try {
      return await trialConfigurationService.updateConfiguration(
        configurationId,
        payload,
      );
    } catch (error) {
      return rejectWithValue(
        error.response?.data || {
          message: "Failed to update trial configuration.",
        },
      );
    }
  },
);

// Set Default Trial Configuration
export const setDefaultTrialConfiguration = createAsyncThunk(
  "trialConfiguration/setDefaultTrialConfiguration",
  async ({ configurationId, payload }, { rejectWithValue }) => {
    try {
      return await trialConfigurationService.setDefaultConfiguration(
        configurationId,
        payload,
      );
    } catch (error) {
      return rejectWithValue(
        error.response?.data || {
          message: "Failed to set default trial configuration.",
        },
      );
    }
  },
);
