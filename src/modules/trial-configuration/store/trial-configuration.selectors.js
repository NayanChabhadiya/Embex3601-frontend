const selectTrialConfigurationState = (state) => state.trialConfiguration;

// -----------------------------------------------------------------------------
// Trial Configuration Data
// -----------------------------------------------------------------------------

export const selectTrialConfigurations = (state) =>
  selectTrialConfigurationState(state)?.trialConfigurations ?? [];

export const selectSelectedTrialConfiguration = (state) =>
  selectTrialConfigurationState(state)?.selectedTrialConfiguration ?? null;

export const selectActiveTrialConfiguration = (state) =>
  selectTrialConfigurationState(state)?.activeTrialConfiguration ?? null;

export const selectDefaultTrialConfiguration = (state) =>
  selectTrialConfigurationState(state)?.defaultTrialConfiguration ?? null;

// -----------------------------------------------------------------------------
// Pagination
// -----------------------------------------------------------------------------

export const selectTrialConfigurationPagination = (state) =>
  selectTrialConfigurationState(state)?.pagination ?? null;

// -----------------------------------------------------------------------------
// Loading
// -----------------------------------------------------------------------------

export const selectTrialConfigurationLoading = (state) =>
  selectTrialConfigurationState(state)?.loading ?? {};

export const selectTrialConfigurationListLoading = (state) =>
  selectTrialConfigurationState(state)?.loading?.list ?? false;

export const selectTrialConfigurationCreateLoading = (state) =>
  selectTrialConfigurationState(state)?.loading?.create ?? false;

export const selectTrialConfigurationDetailsLoading = (state) =>
  selectTrialConfigurationState(state)?.loading?.details ?? false;

export const selectTrialConfigurationUpdateLoading = (state) =>
  selectTrialConfigurationState(state)?.loading?.update ?? false;

export const selectActiveTrialConfigurationLoading = (state) =>
  selectTrialConfigurationState(state)?.loading?.active ?? false;

export const selectDefaultTrialConfigurationLoading = (state) =>
  selectTrialConfigurationState(state)?.loading?.default ?? false;

export const selectSetDefaultTrialConfigurationLoading = (state) =>
  selectTrialConfigurationState(state)?.loading?.setDefault ?? false;

// -----------------------------------------------------------------------------
// Errors
// -----------------------------------------------------------------------------

export const selectTrialConfigurationError = (state) =>
  selectTrialConfigurationState(state)?.error ?? {};

export const selectTrialConfigurationListError = (state) =>
  selectTrialConfigurationState(state)?.error?.list ?? null;

export const selectTrialConfigurationCreateError = (state) =>
  selectTrialConfigurationState(state)?.error?.create ?? null;

export const selectTrialConfigurationDetailsError = (state) =>
  selectTrialConfigurationState(state)?.error?.details ?? null;

export const selectTrialConfigurationUpdateError = (state) =>
  selectTrialConfigurationState(state)?.error?.update ?? null;

export const selectActiveTrialConfigurationError = (state) =>
  selectTrialConfigurationState(state)?.error?.active ?? null;

export const selectDefaultTrialConfigurationError = (state) =>
  selectTrialConfigurationState(state)?.error?.default ?? null;

export const selectSetDefaultTrialConfigurationError = (state) =>
  selectTrialConfigurationState(state)?.error?.setDefault ?? null;
