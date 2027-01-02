const selectFeatureState = (state) => state.feature;

export const selectFeatures = (state) =>
  selectFeatureState(state)?.features || [];

export const selectCurrentFeature = (state) =>
  selectFeatureState(state)?.currentFeature || null;

export const selectFeaturePagination = (state) =>
  selectFeatureState(state)?.pagination || {
    page: 1,
    limit: 20,
    total: 0,
    totalPages: 0,
    hasNextPage: false,
    hasPreviousPage: false,
  };

export const selectFeatureLoading = (state) =>
  selectFeatureState(state)?.loading || false;

export const selectFeatureSubmitting = (state) =>
  selectFeatureState(state)?.submitting || false;

export const selectFeatureError = (state) =>
  selectFeatureState(state)?.error || null;
