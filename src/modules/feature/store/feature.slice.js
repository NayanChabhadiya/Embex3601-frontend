import { createSlice } from "@reduxjs/toolkit";

import {
  createFeature,
  getFeatures,
  getFeatureById,
  updateFeature,
  updateFeatureStatus,
  deleteFeature,
} from "./feature.thunks.js";

// -----------------------------------------------------------------------------
// Initial State
// -----------------------------------------------------------------------------

const initialState = {
  features: [],
  currentFeature: null,

  pagination: {
    page: 1,
    limit: 20,
    total: 0,
    totalPages: 0,
    hasNextPage: false,
    hasPreviousPage: false,
  },

  loading: false,
  submitting: false,

  error: null,
};

// -----------------------------------------------------------------------------
// Feature Slice
// -----------------------------------------------------------------------------

const featureSlice = createSlice({
  name: "feature",

  initialState,

  reducers: {
    setCurrentFeature: (state, action) => {
      state.currentFeature = action.payload || null;
    },

    clearFeatureState: () => initialState,

    clearFeatureError: (state) => {
      state.error = null;
    },
  },

  extraReducers: (builder) => {
    // =========================================================================
    // Create Feature
    // =========================================================================

    builder
      .addCase(createFeature.pending, (state) => {
        state.submitting = true;
        state.error = null;
      })
      .addCase(createFeature.fulfilled, (state, action) => {
        state.submitting = false;
        state.error = null;

        const feature =
          action.payload?.data?.feature ||
          action.payload?.feature ||
          action.payload?.data ||
          action.payload ||
          null;

        if (feature?._id) {
          state.features.unshift(feature);
          state.currentFeature = feature;
          state.pagination.total += 1;
        }
      })
      .addCase(createFeature.rejected, (state, action) => {
        state.submitting = false;
        state.error = action.payload || "Failed to create feature.";
      });

    // =========================================================================
    // Get All Features
    // =========================================================================

    builder
      .addCase(getFeatures.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(getFeatures.fulfilled, (state, action) => {
        state.loading = false;
        state.error = null;

        const features =
          action.payload?.data?.features ||
          action.payload?.data ||
          action.payload?.features ||
          action.payload;

        state.features = Array.isArray(features) ? features : [];

        state.pagination = {
          ...initialState.pagination,
          ...(action.payload?.meta || {}),
        };
      })
      .addCase(getFeatures.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || "Failed to fetch features.";
      });

    // =========================================================================
    // Get Feature By ID
    // =========================================================================

    builder
      .addCase(getFeatureById.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(getFeatureById.fulfilled, (state, action) => {
        state.loading = false;
        state.error = null;

        const feature =
          action.payload?.data?.feature ||
          action.payload?.feature ||
          action.payload?.data ||
          action.payload ||
          null;

        state.currentFeature = feature;
      })
      .addCase(getFeatureById.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || "Failed to fetch feature.";
      });

    // =========================================================================
    // Update Feature
    // =========================================================================

    builder
      .addCase(updateFeature.pending, (state) => {
        state.submitting = true;
        state.error = null;
      })
      .addCase(updateFeature.fulfilled, (state, action) => {
        state.submitting = false;
        state.error = null;

        const feature =
          action.payload?.data?.feature ||
          action.payload?.feature ||
          action.payload?.data ||
          action.payload ||
          null;

        if (feature?._id) {
          state.currentFeature = feature;

          const index = state.features.findIndex(
            (item) => item._id === feature._id,
          );

          if (index !== -1) {
            state.features[index] = feature;
          }
        }
      })
      .addCase(updateFeature.rejected, (state, action) => {
        state.submitting = false;
        state.error = action.payload || "Failed to update feature.";
      });

    // =========================================================================
    // Update Feature Status
    // =========================================================================

    builder
      .addCase(updateFeatureStatus.pending, (state) => {
        state.submitting = true;
        state.error = null;
      })
      .addCase(updateFeatureStatus.fulfilled, (state, action) => {
        state.submitting = false;
        state.error = null;

        const feature =
          action.payload?.data?.feature ||
          action.payload?.feature ||
          action.payload?.data ||
          action.payload ||
          null;

        if (feature?._id) {
          const index = state.features.findIndex(
            (item) => item._id === feature._id,
          );

          if (index !== -1) {
            state.features[index] = feature;
          }

          if (state.currentFeature?._id === feature._id) {
            state.currentFeature = feature;
          }
        }
      })
      .addCase(updateFeatureStatus.rejected, (state, action) => {
        state.submitting = false;
        state.error = action.payload || "Failed to update feature status.";
      });

    // =========================================================================
    // Delete Feature
    // =========================================================================

    builder
      .addCase(deleteFeature.pending, (state) => {
        state.submitting = true;
        state.error = null;
      })
      .addCase(deleteFeature.fulfilled, (state, action) => {
        state.submitting = false;
        state.error = null;

        const featureId = action.meta.arg;

        state.features = state.features.filter(
          (item) => item._id !== featureId,
        );

        if (state.currentFeature?._id === featureId) {
          state.currentFeature = null;
        }

        state.pagination.total = Math.max(0, state.pagination.total - 1);
      })
      .addCase(deleteFeature.rejected, (state, action) => {
        state.submitting = false;
        state.error = action.payload || "Failed to delete feature.";
      });
  },
});

// -----------------------------------------------------------------------------
// Actions
// -----------------------------------------------------------------------------

export const { setCurrentFeature, clearFeatureState, clearFeatureError } =
  featureSlice.actions;

// -----------------------------------------------------------------------------
// Reducer
// -----------------------------------------------------------------------------

export default featureSlice.reducer;
