import { createSlice } from "@reduxjs/toolkit";

import {
  createFeature,
  getFeatures,
  getFeatureById,
  getFeatureByKey,
  updateFeature,
  deleteFeature,
} from "./feature.thunks.js";

// -----------------------------------------------------------------------------
// Initial State
// -----------------------------------------------------------------------------

const initialState = {
  features: [],
  selectedFeature: null,

  pagination: {
    page: 1,
    limit: 20,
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
    delete: false,
  },

  error: {
    list: null,
    create: null,
    details: null,
    update: null,
    delete: null,
  },
};

// -----------------------------------------------------------------------------
// Helpers
// -----------------------------------------------------------------------------

const getErrorMessage = (error) =>
  error?.message || "Something went wrong. Please try again.";

const getResponseData = (payload) => payload?.data ?? null;

// -----------------------------------------------------------------------------
// Feature Slice
// -----------------------------------------------------------------------------

const featureSlice = createSlice({
  name: "feature",
  initialState,

  reducers: {
    clearFeatureErrors: (state) => {
      Object.keys(state.error).forEach((key) => {
        state.error[key] = null;
      });
    },

    clearFeatureError: (state, action) => {
      const key = action.payload;

      if (Object.hasOwn(state.error, key)) {
        state.error[key] = null;
      }
    },

    clearSelectedFeature: (state) => {
      state.selectedFeature = null;
    },

    resetFeatureState: () => initialState,
  },

  extraReducers: (builder) => {
    builder

      // -----------------------------------------------------------------------
      // Create Feature
      // -----------------------------------------------------------------------

      .addCase(createFeature.pending, (state) => {
        state.loading.create = true;
        state.error.create = null;
      })
      .addCase(createFeature.fulfilled, (state, action) => {
        state.loading.create = false;

        const feature = getResponseData(action.payload);

        if (feature) {
          state.selectedFeature = feature;
        }
      })
      .addCase(createFeature.rejected, (state, action) => {
        state.loading.create = false;
        state.error.create = getErrorMessage(action.payload);
      })

      // -----------------------------------------------------------------------
      // Get All Features
      // -----------------------------------------------------------------------

      .addCase(getFeatures.pending, (state) => {
        state.loading.list = true;
        state.error.list = null;
      })
      .addCase(getFeatures.fulfilled, (state, action) => {
        state.loading.list = false;

        state.features = getResponseData(action.payload) || [];

        state.pagination = {
          ...state.pagination,
          ...(action.payload?.meta || {}),
        };
      })
      .addCase(getFeatures.rejected, (state, action) => {
        state.loading.list = false;
        state.error.list = getErrorMessage(action.payload);
      })

      // -----------------------------------------------------------------------
      // Get Feature By ID
      // -----------------------------------------------------------------------

      .addCase(getFeatureById.pending, (state) => {
        state.loading.details = true;
        state.error.details = null;
      })
      .addCase(getFeatureById.fulfilled, (state, action) => {
        state.loading.details = false;

        state.selectedFeature = getResponseData(action.payload);
      })
      .addCase(getFeatureById.rejected, (state, action) => {
        state.loading.details = false;
        state.error.details = getErrorMessage(action.payload);
      })

      // -----------------------------------------------------------------------
      // Get Feature By Key
      // -----------------------------------------------------------------------

      .addCase(getFeatureByKey.pending, (state) => {
        state.loading.details = true;
        state.error.details = null;
      })
      .addCase(getFeatureByKey.fulfilled, (state, action) => {
        state.loading.details = false;

        state.selectedFeature = getResponseData(action.payload);
      })
      .addCase(getFeatureByKey.rejected, (state, action) => {
        state.loading.details = false;
        state.error.details = getErrorMessage(action.payload);
      })

      // -----------------------------------------------------------------------
      // Update Feature
      // -----------------------------------------------------------------------

      .addCase(updateFeature.pending, (state) => {
        state.loading.update = true;
        state.error.update = null;
      })
      .addCase(updateFeature.fulfilled, (state, action) => {
        state.loading.update = false;

        const updatedFeature = getResponseData(action.payload);

        if (!updatedFeature) return;

        const index = state.features.findIndex(
          (feature) => feature.id === updatedFeature.id,
        );

        if (index !== -1) {
          state.features[index] = updatedFeature;
        }

        if (state.selectedFeature?.id === updatedFeature.id) {
          state.selectedFeature = updatedFeature;
        }
      })
      .addCase(updateFeature.rejected, (state, action) => {
        state.loading.update = false;
        state.error.update = getErrorMessage(action.payload);
      })

      // -----------------------------------------------------------------------
      // Delete Feature
      // -----------------------------------------------------------------------

      .addCase(deleteFeature.pending, (state) => {
        state.loading.delete = true;
        state.error.delete = null;
      })
      .addCase(deleteFeature.fulfilled, (state, action) => {
        state.loading.delete = false;

        const deletedFeature = getResponseData(action.payload);

        if (!deletedFeature?.id) return;

        state.features = state.features.filter(
          (feature) => feature.id !== deletedFeature.id,
        );

        if (state.selectedFeature?.id === deletedFeature.id) {
          state.selectedFeature = null;
        }
      })
      .addCase(deleteFeature.rejected, (state, action) => {
        state.loading.delete = false;
        state.error.delete = getErrorMessage(action.payload);
      });
  },
});

// -----------------------------------------------------------------------------
// Actions & Reducer
// -----------------------------------------------------------------------------

export const {
  clearFeatureErrors,
  clearFeatureError,
  clearSelectedFeature,
  resetFeatureState,
} = featureSlice.actions;

export default featureSlice.reducer;
