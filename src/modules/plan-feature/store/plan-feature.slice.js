import { createSlice } from "@reduxjs/toolkit";

import {
  createPlanFeature,
  getPlanFeatures,
  getPlanFeatureById,
  updatePlanFeature,
  deletePlanFeature,
  enablePlanFeature,
  disablePlanFeature,
} from "./plan-feature.thunks.js";

// -----------------------------------------------------------------------------
// Initial State
// -----------------------------------------------------------------------------

const initialState = {
  planFeatures: [],
  selectedPlanFeature: null,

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
    delete: false,
    enable: false,
    disable: false,
  },

  error: {
    list: null,
    create: null,
    details: null,
    update: null,
    delete: null,
    enable: null,
    disable: null,
  },
};

// -----------------------------------------------------------------------------
// Helpers
// -----------------------------------------------------------------------------

const getErrorMessage = (error) =>
  error?.message || "Something went wrong. Please try again.";

const getResponseData = (payload) => payload?.data ?? null;

const getPlanFeatureId = (planFeature) => {
  const id = planFeature?.id ?? planFeature?._id ?? null;

  return id === null || id === undefined ? null : String(id);
};

const updatePlanFeatureInState = (state, updatedPlanFeature) => {
  if (!updatedPlanFeature) return;

  const updatedId = getPlanFeatureId(updatedPlanFeature);

  if (!updatedId) return;

  const index = state.planFeatures.findIndex(
    (planFeature) => getPlanFeatureId(planFeature) === updatedId,
  );

  if (index !== -1) {
    state.planFeatures[index] = {
      ...state.planFeatures[index],
      ...updatedPlanFeature,
    };
  }

  if (getPlanFeatureId(state.selectedPlanFeature) === updatedId) {
    state.selectedPlanFeature = {
      ...state.selectedPlanFeature,
      ...updatedPlanFeature,
    };
  }
};

// -----------------------------------------------------------------------------
// Plan Feature Slice
// -----------------------------------------------------------------------------

const planFeatureSlice = createSlice({
  name: "planFeature",
  initialState,

  reducers: {
    clearPlanFeatureErrors: (state) => {
      Object.keys(state.error).forEach((key) => {
        state.error[key] = null;
      });
    },

    clearPlanFeatureError: (state, action) => {
      const key = action.payload;

      if (Object.hasOwn(state.error, key)) {
        state.error[key] = null;
      }
    },

    clearSelectedPlanFeature: (state) => {
      state.selectedPlanFeature = null;
    },

    resetPlanFeatureState: () => initialState,
  },

  extraReducers: (builder) => {
    builder

      // -----------------------------------------------------------------------
      // Create Plan Feature
      // -----------------------------------------------------------------------

      .addCase(createPlanFeature.pending, (state) => {
        state.loading.create = true;
        state.error.create = null;
      })
      .addCase(createPlanFeature.fulfilled, (state, action) => {
        state.loading.create = false;

        const planFeature = getResponseData(action.payload);

        if (planFeature) {
          state.selectedPlanFeature = planFeature;
        }
      })
      .addCase(createPlanFeature.rejected, (state, action) => {
        state.loading.create = false;
        state.error.create = getErrorMessage(action.payload);
      })

      // -----------------------------------------------------------------------
      // Get All Plan Features
      // -----------------------------------------------------------------------

      .addCase(getPlanFeatures.pending, (state) => {
        state.loading.list = true;
        state.error.list = null;
      })
      .addCase(getPlanFeatures.fulfilled, (state, action) => {
        state.loading.list = false;

        state.planFeatures = getResponseData(action.payload) || [];

        state.pagination = {
          ...state.pagination,
          ...(action.payload?.meta || {}),
        };
      })
      .addCase(getPlanFeatures.rejected, (state, action) => {
        state.loading.list = false;
        state.error.list = getErrorMessage(action.payload);
      })

      // -----------------------------------------------------------------------
      // Get Plan Feature By ID
      // -----------------------------------------------------------------------

      .addCase(getPlanFeatureById.pending, (state) => {
        state.loading.details = true;
        state.error.details = null;
      })
      .addCase(getPlanFeatureById.fulfilled, (state, action) => {
        state.loading.details = false;

        state.selectedPlanFeature = getResponseData(action.payload);
      })
      .addCase(getPlanFeatureById.rejected, (state, action) => {
        state.loading.details = false;
        state.error.details = getErrorMessage(action.payload);
      })

      // -----------------------------------------------------------------------
      // Update Plan Feature
      // -----------------------------------------------------------------------

      .addCase(updatePlanFeature.pending, (state) => {
        state.loading.update = true;
        state.error.update = null;
      })
      .addCase(updatePlanFeature.fulfilled, (state, action) => {
        state.loading.update = false;

        const updatedPlanFeature = getResponseData(action.payload);

        updatePlanFeatureInState(state, updatedPlanFeature);
      })
      .addCase(updatePlanFeature.rejected, (state, action) => {
        state.loading.update = false;
        state.error.update = getErrorMessage(action.payload);
      })

      // -----------------------------------------------------------------------
      // Delete Plan Feature
      // -----------------------------------------------------------------------

      .addCase(deletePlanFeature.pending, (state) => {
        state.loading.delete = true;
        state.error.delete = null;
      })
      .addCase(deletePlanFeature.fulfilled, (state, action) => {
        state.loading.delete = false;

        const planFeatureId = String(action.meta.arg);

        const existingCount = state.planFeatures.length;

        state.planFeatures = state.planFeatures.filter(
          (planFeature) => getPlanFeatureId(planFeature) !== planFeatureId,
        );

        if (state.planFeatures.length < existingCount) {
          state.pagination.total = Math.max(0, state.pagination.total - 1);
        }

        if (getPlanFeatureId(state.selectedPlanFeature) === planFeatureId) {
          state.selectedPlanFeature = null;
        }
      })
      .addCase(deletePlanFeature.rejected, (state, action) => {
        state.loading.delete = false;
        state.error.delete = getErrorMessage(action.payload);
      })

      // -----------------------------------------------------------------------
      // Enable Plan Feature
      // -----------------------------------------------------------------------

      .addCase(enablePlanFeature.pending, (state) => {
        state.loading.enable = true;
        state.error.enable = null;
      })
      .addCase(enablePlanFeature.fulfilled, (state, action) => {
        state.loading.enable = false;

        const responsePlanFeature = getResponseData(action.payload);

        if (responsePlanFeature) {
          updatePlanFeatureInState(state, responsePlanFeature);
        } else {
          updatePlanFeatureInState(state, {
            id: action.meta.arg,
            isEnabled: true,
          });
        }
      })
      .addCase(enablePlanFeature.rejected, (state, action) => {
        state.loading.enable = false;
        state.error.enable = getErrorMessage(action.payload);
      })

      // -----------------------------------------------------------------------
      // Disable Plan Feature
      // -----------------------------------------------------------------------

      .addCase(disablePlanFeature.pending, (state) => {
        state.loading.disable = true;
        state.error.disable = null;
      })
      .addCase(disablePlanFeature.fulfilled, (state, action) => {
        state.loading.disable = false;

        const responsePlanFeature = getResponseData(action.payload);

        if (responsePlanFeature) {
          updatePlanFeatureInState(state, responsePlanFeature);
        } else {
          updatePlanFeatureInState(state, {
            id: action.meta.arg,
            isEnabled: false,
          });
        }
      })
      .addCase(disablePlanFeature.rejected, (state, action) => {
        state.loading.disable = false;
        state.error.disable = getErrorMessage(action.payload);
      });
  },
});

// -----------------------------------------------------------------------------
// Actions & Reducer
// -----------------------------------------------------------------------------

export const {
  clearPlanFeatureErrors,
  clearPlanFeatureError,
  clearSelectedPlanFeature,
  resetPlanFeatureState,
} = planFeatureSlice.actions;

export default planFeatureSlice.reducer;
