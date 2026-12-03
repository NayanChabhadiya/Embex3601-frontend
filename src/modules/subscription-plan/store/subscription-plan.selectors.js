const selectSubscriptionPlanState = (state) => state.subscriptionPlan;

// -----------------------------------------------------------------------------
// Subscription Plan Data
// -----------------------------------------------------------------------------

export const selectSubscriptionPlans = (state) =>
  selectSubscriptionPlanState(state)?.subscriptionPlans ?? [];

export const selectSelectedSubscriptionPlan = (state) =>
  selectSubscriptionPlanState(state)?.selectedSubscriptionPlan ?? null;

// -----------------------------------------------------------------------------
// Pagination
// -----------------------------------------------------------------------------

export const selectSubscriptionPlanPagination = (state) =>
  selectSubscriptionPlanState(state)?.pagination ?? null;

// -----------------------------------------------------------------------------
// Loading
// -----------------------------------------------------------------------------

export const selectSubscriptionPlanLoading = (state) =>
  selectSubscriptionPlanState(state)?.loading ?? {};

export const selectSubscriptionPlanListLoading = (state) =>
  selectSubscriptionPlanState(state)?.loading?.list ?? false;

export const selectSubscriptionPlanCreateLoading = (state) =>
  selectSubscriptionPlanState(state)?.loading?.create ?? false;

export const selectSubscriptionPlanDetailsLoading = (state) =>
  selectSubscriptionPlanState(state)?.loading?.details ?? false;

export const selectSubscriptionPlanUpdateLoading = (state) =>
  selectSubscriptionPlanState(state)?.loading?.update ?? false;

export const selectSubscriptionPlanDeleteLoading = (state) =>
  selectSubscriptionPlanState(state)?.loading?.delete ?? false;

export const selectSubscriptionPlanActivateLoading = (state) =>
  selectSubscriptionPlanState(state)?.loading?.activate ?? false;

export const selectSubscriptionPlanDeactivateLoading = (state) =>
  selectSubscriptionPlanState(state)?.loading?.deactivate ?? false;

// -----------------------------------------------------------------------------
// Errors
// -----------------------------------------------------------------------------

export const selectSubscriptionPlanError = (state) =>
  selectSubscriptionPlanState(state)?.error ?? {};

export const selectSubscriptionPlanListError = (state) =>
  selectSubscriptionPlanState(state)?.error?.list ?? null;

export const selectSubscriptionPlanCreateError = (state) =>
  selectSubscriptionPlanState(state)?.error?.create ?? null;

export const selectSubscriptionPlanDetailsError = (state) =>
  selectSubscriptionPlanState(state)?.error?.details ?? null;

export const selectSubscriptionPlanUpdateError = (state) =>
  selectSubscriptionPlanState(state)?.error?.update ?? null;

export const selectSubscriptionPlanDeleteError = (state) =>
  selectSubscriptionPlanState(state)?.error?.delete ?? null;

export const selectSubscriptionPlanActivateError = (state) =>
  selectSubscriptionPlanState(state)?.error?.activate ?? null;

export const selectSubscriptionPlanDeactivateError = (state) =>
  selectSubscriptionPlanState(state)?.error?.deactivate ?? null;

// -----------------------------------------------------------------------------
// Customer Available Subscription Plans
// -----------------------------------------------------------------------------

export const selectAvailableSubscriptionPlans = (state) =>
  selectSubscriptionPlanState(state)?.availableSubscriptionPlans ?? [];

export const selectAvailablePlansPagination = (state) =>
  selectSubscriptionPlanState(state)?.availablePlansPagination ?? null;

// -----------------------------------------------------------------------------
// Customer Available Plans Loading
// -----------------------------------------------------------------------------

export const selectAvailablePlansLoading = (state) =>
  selectSubscriptionPlanState(state)?.loading?.availablePlans ?? false;

// -----------------------------------------------------------------------------
// Customer Available Plans Error
// -----------------------------------------------------------------------------

export const selectAvailablePlansError = (state) =>
  selectSubscriptionPlanState(state)?.error?.availablePlans ?? null;
