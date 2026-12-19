import { createSlice } from "@reduxjs/toolkit";

import {
  createTrialConfiguration,
  fetchTrialConfigurations,
  fetchActiveTrialConfiguration,
  fetchDefaultTrialConfiguration,
  getTrialConfigurationById,
  updateTrialConfiguration,
  setDefaultTrialConfiguration,
} from "./trial-configuration.thunks.js";

// -----------------------------------------------------------------------------
// Initial State
// -----------------------------------------------------------------------------

const initialState = {
  trialConfigurations: [],
  selectedTrialConfiguration: null,
  activeTrialConfiguration: null,
  defaultTrialConfiguration: null,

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
    update: false,
    active: false,
    default: false,
    setDefault: false,
  },

  error: {
    list: null,
    create: null,
    details: null,
    update: null,
    active: null,
    default: null,
    setDefault: null,
  },
};

// -----------------------------------------------------------------------------
// Helpers
// -----------------------------------------------------------------------------

const getErrorMessage = (error) =>
  error?.message || "Something went wrong. Please try again.";

const getResponseData = (payload) => payload?.data ?? null;

const getConfigurationId = (configuration) => {
  const id = configuration?.id ?? configuration?._id ?? null;
  return id === null || id === undefined ? null : String(id);
};

const updateConfigurationInState = (state, updatedConfiguration) => {
  if (!updatedConfiguration) return;

  const updatedId = getConfigurationId(updatedConfiguration);

  if (!updatedId) return;

  const index = state.trialConfigurations.findIndex(
    (configuration) => getConfigurationId(configuration) === updatedId,
  );

  if (index !== -1) {
    state.trialConfigurations[index] = {
      ...state.trialConfigurations[index],
      ...updatedConfiguration,
    };
  }

  if (getConfigurationId(state.selectedTrialConfiguration) === updatedId) {
    state.selectedTrialConfiguration = {
      ...state.selectedTrialConfiguration,
      ...updatedConfiguration,
    };
  }

  if (getConfigurationId(state.activeTrialConfiguration) === updatedId) {
    state.activeTrialConfiguration = {
      ...state.activeTrialConfiguration,
      ...updatedConfiguration,
    };
  }

  if (getConfigurationId(state.defaultTrialConfiguration) === updatedId) {
    state.defaultTrialConfiguration = {
      ...state.defaultTrialConfiguration,
      ...updatedConfiguration,
    };
  }
};

// -----------------------------------------------------------------------------
// Trial Configuration Slice
// -----------------------------------------------------------------------------

const trialConfigurationSlice = createSlice({
  name: "trialConfiguration",
  initialState,

  reducers: {
    clearTrialConfigurationErrors: (state) => {
      Object.keys(state.error).forEach((key) => {
        state.error[key] = null;
      });
    },

    clearTrialConfigurationError: (state, action) => {
      const key = action.payload;

      if (Object.hasOwn(state.error, key)) {
        state.error[key] = null;
      }
    },

    clearSelectedTrialConfiguration: (state) => {
      state.selectedTrialConfiguration = null;
    },

    resetTrialConfigurationState: () => initialState,
  },

  extraReducers: (builder) => {
    builder

      // -----------------------------------------------------------------------
      // Create Trial Configuration
      // -----------------------------------------------------------------------

      .addCase(createTrialConfiguration.pending, (state) => {
        state.loading.create = true;
        state.error.create = null;
      })
      .addCase(createTrialConfiguration.fulfilled, (state, action) => {
        state.loading.create = false;
        state.selectedTrialConfiguration = getResponseData(action.payload);
      })
      .addCase(createTrialConfiguration.rejected, (state, action) => {
        state.loading.create = false;
        state.error.create = getErrorMessage(action.payload);
      })

      // -----------------------------------------------------------------------
      // Get All Trial Configurations
      // -----------------------------------------------------------------------

      .addCase(fetchTrialConfigurations.pending, (state) => {
        state.loading.list = true;
        state.error.list = null;
      })
      .addCase(fetchTrialConfigurations.fulfilled, (state, action) => {
        state.loading.list = false;

        state.trialConfigurations = getResponseData(action.payload) || [];

        state.pagination = {
          ...state.pagination,
          ...(action.payload?.meta || {}),
        };
      })
      .addCase(fetchTrialConfigurations.rejected, (state, action) => {
        state.loading.list = false;
        state.error.list = getErrorMessage(action.payload);
      })

      // -----------------------------------------------------------------------
      // Get Active Trial Configuration
      // -----------------------------------------------------------------------

      .addCase(fetchActiveTrialConfiguration.pending, (state) => {
        state.loading.active = true;
        state.error.active = null;
      })
      .addCase(fetchActiveTrialConfiguration.fulfilled, (state, action) => {
        state.loading.active = false;
        state.activeTrialConfiguration = getResponseData(action.payload);
      })
      .addCase(fetchActiveTrialConfiguration.rejected, (state, action) => {
        state.loading.active = false;
        state.error.active = getErrorMessage(action.payload);
      })

      // -----------------------------------------------------------------------
      // Get Default Trial Configuration
      // -----------------------------------------------------------------------

      .addCase(fetchDefaultTrialConfiguration.pending, (state) => {
        state.loading.default = true;
        state.error.default = null;
      })
      .addCase(fetchDefaultTrialConfiguration.fulfilled, (state, action) => {
        state.loading.default = false;
        state.defaultTrialConfiguration = getResponseData(action.payload);
      })
      .addCase(fetchDefaultTrialConfiguration.rejected, (state, action) => {
        state.loading.default = false;
        state.error.default = getErrorMessage(action.payload);
      })

      // -----------------------------------------------------------------------
      // Get Trial Configuration By ID
      // -----------------------------------------------------------------------

      .addCase(getTrialConfigurationById.pending, (state) => {
        state.loading.details = true;
        state.error.details = null;
      })
      .addCase(getTrialConfigurationById.fulfilled, (state, action) => {
        state.loading.details = false;
        state.selectedTrialConfiguration = getResponseData(action.payload);
      })
      .addCase(getTrialConfigurationById.rejected, (state, action) => {
        state.loading.details = false;
        state.error.details = getErrorMessage(action.payload);
      })

      // -----------------------------------------------------------------------
      // Update Trial Configuration
      // -----------------------------------------------------------------------

      .addCase(updateTrialConfiguration.pending, (state) => {
        state.loading.update = true;
        state.error.update = null;
      })
      .addCase(updateTrialConfiguration.fulfilled, (state, action) => {
        state.loading.update = false;

        const updatedConfiguration = getResponseData(action.payload);
        updateConfigurationInState(state, updatedConfiguration);
      })
      .addCase(updateTrialConfiguration.rejected, (state, action) => {
        state.loading.update = false;
        state.error.update = getErrorMessage(action.payload);
      })

      // -----------------------------------------------------------------------
      // Set Default Trial Configuration
      // -----------------------------------------------------------------------

      .addCase(setDefaultTrialConfiguration.pending, (state) => {
        state.loading.setDefault = true;
        state.error.setDefault = null;
      })
      .addCase(setDefaultTrialConfiguration.fulfilled, (state, action) => {
        state.loading.setDefault = false;

        const defaultConfiguration = getResponseData(action.payload);

        if (defaultConfiguration) {
          state.defaultTrialConfiguration = defaultConfiguration;
          updateConfigurationInState(state, defaultConfiguration);
        }
      })
      .addCase(setDefaultTrialConfiguration.rejected, (state, action) => {
        state.loading.setDefault = false;
        state.error.setDefault = getErrorMessage(action.payload);
      });
  },
});

// -----------------------------------------------------------------------------
// Actions & Reducer
// -----------------------------------------------------------------------------

export const {
  clearTrialConfigurationErrors,
  clearTrialConfigurationError,
  clearSelectedTrialConfiguration,
  resetTrialConfigurationState,
} = trialConfigurationSlice.actions;

export default trialConfigurationSlice.reducer;
