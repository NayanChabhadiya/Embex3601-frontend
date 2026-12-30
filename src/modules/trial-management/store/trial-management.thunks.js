import { createAsyncThunk } from "@reduxjs/toolkit";

import trialManagementService from "../services/trial-management.service.js";

// -----------------------------------------------------------------------------
// Trial Configuration Thunks
// -----------------------------------------------------------------------------

// Create Configuration
export const createTrialConfiguration = createAsyncThunk(
  "trialManagement/createTrialConfiguration",
  async (payload, { rejectWithValue }) => {
    try {
      return await trialManagementService.createConfiguration(payload);
    } catch (error) {
      return rejectWithValue(
        error?.response?.data ||
          error?.message ||
          "Failed to create trial configuration.",
      );
    }
  },
);

// Get All Configurations
export const getTrialConfigurations = createAsyncThunk(
  "trialManagement/getTrialConfigurations",
  async (_, { rejectWithValue }) => {
    try {
      return await trialManagementService.getConfigurations();
    } catch (error) {
      return rejectWithValue(
        error?.response?.data ||
          error?.message ||
          "Failed to fetch trial configurations.",
      );
    }
  },
);

// Get Configuration By ID
export const getTrialConfigurationById = createAsyncThunk(
  "trialManagement/getTrialConfigurationById",
  async (configurationId, { rejectWithValue }) => {
    try {
      return await trialManagementService.getConfigurationById(configurationId);
    } catch (error) {
      return rejectWithValue(
        error?.response?.data ||
          error?.message ||
          "Failed to fetch trial configuration.",
      );
    }
  },
);

// Update Configuration
export const updateTrialConfiguration = createAsyncThunk(
  "trialManagement/updateTrialConfiguration",
  async ({ configurationId, payload }, { rejectWithValue }) => {
    try {
      return await trialManagementService.updateConfiguration(
        configurationId,
        payload,
      );
    } catch (error) {
      return rejectWithValue(
        error?.response?.data ||
          error?.message ||
          "Failed to update trial configuration.",
      );
    }
  },
);

// Update Configuration Status
export const updateTrialConfigurationStatus = createAsyncThunk(
  "trialManagement/updateTrialConfigurationStatus",
  async ({ configurationId, status }, { rejectWithValue }) => {
    try {
      return await trialManagementService.updateConfigurationStatus(
        configurationId,
        status,
      );
    } catch (error) {
      return rejectWithValue(
        error?.response?.data ||
          error?.message ||
          "Failed to update trial configuration status.",
      );
    }
  },
);

// Set Default Configuration
export const setDefaultTrialConfiguration = createAsyncThunk(
  "trialManagement/setDefaultTrialConfiguration",
  async (configurationId, { rejectWithValue }) => {
    try {
      return await trialManagementService.setDefaultConfiguration(
        configurationId,
      );
    } catch (error) {
      return rejectWithValue(
        error?.response?.data ||
          error?.message ||
          "Failed to set default trial configuration.",
      );
    }
  },
);

// -----------------------------------------------------------------------------
// Trial Allocation Thunks
// -----------------------------------------------------------------------------

// Check User Trial Eligibility
export const checkTrialEligibility = createAsyncThunk(
  "trialManagement/checkTrialEligibility",
  async (userId, { rejectWithValue }) => {
    try {
      return await trialManagementService.checkEligibility(userId);
    } catch (error) {
      return rejectWithValue(
        error?.response?.data ||
          error?.message ||
          "Failed to check trial eligibility.",
      );
    }
  },
);

// Get Trial Allocations By Account
export const getTrialByAccount = createAsyncThunk(
  "trialManagement/getTrialByAccount",
  async (accountId, { rejectWithValue }) => {
    try {
      return await trialManagementService.getTrialByAccount(accountId);
    } catch (error) {
      return rejectWithValue(
        error?.response?.data ||
          error?.message ||
          "Failed to fetch account trial allocations.",
      );
    }
  },
);

// Get All Trial Allocations (Platform Admin Monitoring)
export const getAllTrialAllocations = createAsyncThunk(
  "trialManagement/getAllTrialAllocations",
  async (params = {}, { rejectWithValue }) => {
    try {
      return await trialManagementService.getAllAllocations(params);
    } catch (error) {
      return rejectWithValue(
        error?.response?.data ||
          error?.message ||
          "Failed to fetch trial allocations.",
      );
    }
  },
);
