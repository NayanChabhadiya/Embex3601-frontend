const selectTrialManagementState = (state) => state.trialManagement;

export const selectTrialConfigurations = (state) =>
  selectTrialManagementState(state)?.configurations || [];

export const selectCurrentTrialConfiguration = (state) =>
  selectTrialManagementState(state)?.currentConfiguration || null;

export const selectTrialEligibility = (state) =>
  selectTrialManagementState(state)?.eligibility || null;

export const selectTrialAllocations = (state) =>
  selectTrialManagementState(state)?.allocations || [];

export const selectTrialManagementLoading = (state) =>
  selectTrialManagementState(state)?.loading || false;

export const selectTrialManagementSubmitting = (state) =>
  selectTrialManagementState(state)?.submitting || false;

export const selectTrialManagementError = (state) =>
  selectTrialManagementState(state)?.error || null;

// -----------------------------------------------------------------------------
// Trial Allocation Monitoring Selectors
// -----------------------------------------------------------------------------

export const selectTrialAllocationPagination = (state) =>
  selectTrialManagementState(state)?.allocationPagination || {
    page: 1,
    limit: 20,
    total: 0,
    totalPages: 0,
    hasNextPage: false,
    hasPreviousPage: false,
  };

export const selectTrialAllocationListLoading = (state) =>
  selectTrialManagementState(state)?.allocationListLoading || false;

export const selectTrialAllocationListError = (state) =>
  selectTrialManagementState(state)?.allocationListError || null;
