// -----------------------------------------------------------------------------
// Feature Selectors
// -----------------------------------------------------------------------------

const selectFeatureState = (state) => state.feature;

// Feature Data
export const selectFeatures = (state) =>
  selectFeatureState(state)?.features ?? [];

export const selectSelectedFeature = (state) =>
  selectFeatureState(state)?.selectedFeature ?? null;

// Pagination
export const selectFeaturePagination = (state) =>
  selectFeatureState(state)?.pagination ?? null;

// Loading
export const selectFeatureLoading = (state) =>
  selectFeatureState(state)?.loading ?? {};

export const selectFeatureListLoading = (state) =>
  selectFeatureState(state)?.loading?.list ?? false;

export const selectFeatureCreateLoading = (state) =>
  selectFeatureState(state)?.loading?.create ?? false;

export const selectFeatureDetailsLoading = (state) =>
  selectFeatureState(state)?.loading?.details ?? false;

export const selectFeatureUpdateLoading = (state) =>
  selectFeatureState(state)?.loading?.update ?? false;

export const selectFeatureDeleteLoading = (state) =>
  selectFeatureState(state)?.loading?.delete ?? false;

// Errors
export const selectFeatureError = (state) =>
  selectFeatureState(state)?.error ?? {};

export const selectFeatureListError = (state) =>
  selectFeatureState(state)?.error?.list ?? null;

export const selectFeatureCreateError = (state) =>
  selectFeatureState(state)?.error?.create ?? null;

export const selectFeatureDetailsError = (state) =>
  selectFeatureState(state)?.error?.details ?? null;

export const selectFeatureUpdateError = (state) =>
  selectFeatureState(state)?.error?.update ?? null;

export const selectFeatureDeleteError = (state) =>
  selectFeatureState(state)?.error?.delete ?? null;
