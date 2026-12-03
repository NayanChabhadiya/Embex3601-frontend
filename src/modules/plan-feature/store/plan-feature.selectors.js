const selectPlanFeatureState = (state) => state.planFeature;

// -----------------------------------------------------------------------------
// Plan Feature Data
// -----------------------------------------------------------------------------

export const selectPlanFeatures = (state) =>
  selectPlanFeatureState(state)?.planFeatures ?? [];

export const selectSelectedPlanFeature = (state) =>
  selectPlanFeatureState(state)?.selectedPlanFeature ?? null;

// -----------------------------------------------------------------------------
// Pagination
// -----------------------------------------------------------------------------

export const selectPlanFeaturePagination = (state) =>
  selectPlanFeatureState(state)?.pagination ?? null;

// -----------------------------------------------------------------------------
// Loading
// -----------------------------------------------------------------------------

export const selectPlanFeatureLoading = (state) =>
  selectPlanFeatureState(state)?.loading ?? {};

export const selectPlanFeatureListLoading = (state) =>
  selectPlanFeatureState(state)?.loading?.list ?? false;

export const selectPlanFeatureCreateLoading = (state) =>
  selectPlanFeatureState(state)?.loading?.create ?? false;

export const selectPlanFeatureDetailsLoading = (state) =>
  selectPlanFeatureState(state)?.loading?.details ?? false;

export const selectPlanFeatureUpdateLoading = (state) =>
  selectPlanFeatureState(state)?.loading?.update ?? false;

export const selectPlanFeatureDeleteLoading = (state) =>
  selectPlanFeatureState(state)?.loading?.delete ?? false;

export const selectPlanFeatureEnableLoading = (state) =>
  selectPlanFeatureState(state)?.loading?.enable ?? false;

export const selectPlanFeatureDisableLoading = (state) =>
  selectPlanFeatureState(state)?.loading?.disable ?? false;

// -----------------------------------------------------------------------------
// Errors
// -----------------------------------------------------------------------------

export const selectPlanFeatureError = (state) =>
  selectPlanFeatureState(state)?.error ?? {};

export const selectPlanFeatureListError = (state) =>
  selectPlanFeatureState(state)?.error?.list ?? null;

export const selectPlanFeatureCreateError = (state) =>
  selectPlanFeatureState(state)?.error?.create ?? null;

export const selectPlanFeatureDetailsError = (state) =>
  selectPlanFeatureState(state)?.error?.details ?? null;

export const selectPlanFeatureUpdateError = (state) =>
  selectPlanFeatureState(state)?.error?.update ?? null;

export const selectPlanFeatureDeleteError = (state) =>
  selectPlanFeatureState(state)?.error?.delete ?? null;

export const selectPlanFeatureEnableError = (state) =>
  selectPlanFeatureState(state)?.error?.enable ?? null;

export const selectPlanFeatureDisableError = (state) =>
  selectPlanFeatureState(state)?.error?.disable ?? null;
