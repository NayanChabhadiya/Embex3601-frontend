import { createSlice } from "@reduxjs/toolkit";

import {
  createTrialConfiguration,
  getTrialConfigurations,
  getTrialConfigurationById,
  updateTrialConfiguration,
  updateTrialConfigurationStatus,
  setDefaultTrialConfiguration,
  checkTrialEligibility,
  getTrialByAccount,
  getAllTrialAllocations,
} from "./trial-management.thunks.js";

// -----------------------------------------------------------------------------
// Initial State
// -----------------------------------------------------------------------------

const initialState = {
  configurations: [],
  currentConfiguration: null,

  eligibility: null,
  allocations: [],

  allocationPagination: {
    page: 1,
    limit: 20,
    total: 0,
    totalPages: 0,
    hasNextPage: false,
    hasPreviousPage: false,
  },

  loading: false,
  submitting: false,
  allocationListLoading: false,

  error: null,
  allocationListError: null,
};

// -----------------------------------------------------------------------------
// Trial Management Slice
// -----------------------------------------------------------------------------

const trialManagementSlice = createSlice({
  name: "trialManagement",

  initialState,

  reducers: {
    setCurrentTrialConfiguration: (state, action) => {
      state.currentConfiguration = action.payload || null;
    },

    clearTrialManagementState: () => initialState,

    clearTrialManagementError: (state) => {
      state.error = null;
    },

    clearTrialEligibility: (state) => {
      state.eligibility = null;
    },

    clearTrialAllocationListError: (state) => {
      state.allocationListError = null;
    },
  },

  extraReducers: (builder) => {
    // =========================================================================
    // Create Trial Configuration
    // =========================================================================

    builder
      .addCase(createTrialConfiguration.pending, (state) => {
        state.submitting = true;
        state.error = null;
      })
      .addCase(createTrialConfiguration.fulfilled, (state, action) => {
        state.submitting = false;
        state.error = null;

        const configuration =
          action.payload?.data?.configuration ||
          action.payload?.configuration ||
          action.payload?.data ||
          action.payload ||
          null;

        if (configuration?._id) {
          state.configurations.unshift(configuration);
          state.currentConfiguration = configuration;
        }
      })
      .addCase(createTrialConfiguration.rejected, (state, action) => {
        state.submitting = false;
        state.error = action.payload || "Failed to create trial configuration.";
      });

    // =========================================================================
    // Get Trial Configurations
    // =========================================================================

    builder
      .addCase(getTrialConfigurations.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(getTrialConfigurations.fulfilled, (state, action) => {
        state.loading = false;
        state.error = null;

        const configurations =
          action.payload?.data?.configurations ||
          action.payload?.data ||
          action.payload?.configurations ||
          action.payload;

        state.configurations = Array.isArray(configurations)
          ? configurations
          : [];
      })
      .addCase(getTrialConfigurations.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || "Failed to fetch trial configurations.";
      });

    // =========================================================================
    // Get Trial Configuration By ID
    // =========================================================================

    builder
      .addCase(getTrialConfigurationById.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(getTrialConfigurationById.fulfilled, (state, action) => {
        state.loading = false;
        state.error = null;

        const configuration =
          action.payload?.data?.configuration ||
          action.payload?.configuration ||
          action.payload?.data ||
          action.payload ||
          null;

        state.currentConfiguration = configuration;
      })
      .addCase(getTrialConfigurationById.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || "Failed to fetch trial configuration.";
      });

    // =========================================================================
    // Update Trial Configuration
    // =========================================================================

    builder
      .addCase(updateTrialConfiguration.pending, (state) => {
        state.submitting = true;
        state.error = null;
      })
      .addCase(updateTrialConfiguration.fulfilled, (state, action) => {
        state.submitting = false;
        state.error = null;

        const configuration =
          action.payload?.data?.configuration ||
          action.payload?.configuration ||
          action.payload?.data ||
          action.payload ||
          null;

        if (configuration?._id) {
          state.currentConfiguration = configuration;

          const index = state.configurations.findIndex(
            (item) => item._id === configuration._id,
          );

          if (index !== -1) {
            state.configurations[index] = configuration;
          }
        }
      })
      .addCase(updateTrialConfiguration.rejected, (state, action) => {
        state.submitting = false;
        state.error = action.payload || "Failed to update trial configuration.";
      });

    // =========================================================================
    // Update Trial Configuration Status
    // =========================================================================

    builder
      .addCase(updateTrialConfigurationStatus.pending, (state) => {
        state.submitting = true;
        state.error = null;
      })
      .addCase(updateTrialConfigurationStatus.fulfilled, (state, action) => {
        state.submitting = false;
        state.error = null;

        const configuration =
          action.payload?.data?.configuration ||
          action.payload?.configuration ||
          action.payload?.data ||
          action.payload ||
          null;

        if (configuration?._id) {
          const index = state.configurations.findIndex(
            (item) => item._id === configuration._id,
          );

          if (index !== -1) {
            state.configurations[index] = configuration;
          }

          if (state.currentConfiguration?._id === configuration._id) {
            state.currentConfiguration = configuration;
          }
        }
      })
      .addCase(updateTrialConfigurationStatus.rejected, (state, action) => {
        state.submitting = false;
        state.error =
          action.payload || "Failed to update trial configuration status.";
      });

    // =========================================================================
    // Set Default Trial Configuration
    // =========================================================================

    builder
      .addCase(setDefaultTrialConfiguration.pending, (state) => {
        state.submitting = true;
        state.error = null;
      })
      .addCase(setDefaultTrialConfiguration.fulfilled, (state, action) => {
        state.submitting = false;
        state.error = null;

        const configuration =
          action.payload?.data?.configuration ||
          action.payload?.configuration ||
          action.payload?.data ||
          action.payload ||
          null;

        if (configuration?._id) {
          state.configurations = state.configurations.map((item) => ({
            ...item,
            isDefault: item._id === configuration._id,
          }));

          const index = state.configurations.findIndex(
            (item) => item._id === configuration._id,
          );

          if (index !== -1) {
            state.configurations[index] = configuration;
          }

          state.currentConfiguration = configuration;
        }
      })
      .addCase(setDefaultTrialConfiguration.rejected, (state, action) => {
        state.submitting = false;
        state.error =
          action.payload || "Failed to set default trial configuration.";
      });

    // =========================================================================
    // Check Trial Eligibility
    // =========================================================================

    builder
      .addCase(checkTrialEligibility.pending, (state) => {
        state.loading = true;
        state.error = null;
        state.eligibility = null;
      })
      .addCase(checkTrialEligibility.fulfilled, (state, action) => {
        state.loading = false;
        state.error = null;

        state.eligibility =
          action.payload?.data?.data ||
          action.payload?.data ||
          action.payload ||
          null;
      })
      .addCase(checkTrialEligibility.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || "Failed to check trial eligibility.";
      });

    // =========================================================================
    // Get Trial By Account
    // =========================================================================

    builder
      .addCase(getTrialByAccount.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(getTrialByAccount.fulfilled, (state, action) => {
        state.loading = false;
        state.error = null;

        const allocations =
          action.payload?.data?.allocations ||
          action.payload?.data ||
          action.payload?.allocations ||
          action.payload;

        state.allocations = Array.isArray(allocations)
          ? allocations
          : allocations
            ? [allocations]
            : [];
      })
      .addCase(getTrialByAccount.rejected, (state, action) => {
        state.loading = false;
        state.error =
          action.payload || "Failed to fetch account trial allocations.";
      });

    // =========================================================================
    // Get All Trial Allocations (Platform Admin Monitoring)
    // =========================================================================

    builder
      .addCase(getAllTrialAllocations.pending, (state) => {
        state.allocationListLoading = true;
        state.allocationListError = null;
      })
      .addCase(getAllTrialAllocations.fulfilled, (state, action) => {
        state.allocationListLoading = false;
        state.allocationListError = null;

        const allocations =
          action.payload?.data?.allocations ||
          action.payload?.data ||
          action.payload?.allocations ||
          action.payload;

        state.allocations = Array.isArray(allocations)
          ? allocations
          : allocations
            ? [allocations]
            : [];

        state.allocationPagination = {
          ...initialState.allocationPagination,
          ...(action.payload?.meta || {}),
        };
      })
      .addCase(getAllTrialAllocations.rejected, (state, action) => {
        state.allocationListLoading = false;
        state.allocationListError =
          action.payload || "Failed to fetch trial allocations.";
      });
  },
});

// -----------------------------------------------------------------------------
// Actions
// -----------------------------------------------------------------------------

export const {
  setCurrentTrialConfiguration,
  clearTrialManagementState,
  clearTrialManagementError,
  clearTrialEligibility,
  clearTrialAllocationListError,
} = trialManagementSlice.actions;

// -----------------------------------------------------------------------------
// Reducer
// -----------------------------------------------------------------------------

export default trialManagementSlice.reducer;
