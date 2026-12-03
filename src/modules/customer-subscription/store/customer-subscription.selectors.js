const selectCustomerSubscriptionState = (state) => state.customerSubscription;

// -----------------------------------------------------------------------------
// Customer Subscription Data
// -----------------------------------------------------------------------------

export const selectCustomerSubscriptions = (state) =>
  selectCustomerSubscriptionState(state)?.customerSubscriptions ?? [];

export const selectSelectedCustomerSubscription = (state) =>
  selectCustomerSubscriptionState(state)?.selectedCustomerSubscription ?? null;

// -----------------------------------------------------------------------------
// Pagination
// -----------------------------------------------------------------------------

export const selectCustomerSubscriptionPagination = (state) =>
  selectCustomerSubscriptionState(state)?.pagination ?? null;

// -----------------------------------------------------------------------------
// Loading
// -----------------------------------------------------------------------------

export const selectCustomerSubscriptionLoading = (state) =>
  selectCustomerSubscriptionState(state)?.loading ?? {};

export const selectCustomerSubscriptionListLoading = (state) =>
  selectCustomerSubscriptionState(state)?.loading?.list ?? false;

export const selectCustomerSubscriptionCreateLoading = (state) =>
  selectCustomerSubscriptionState(state)?.loading?.create ?? false;

export const selectCustomerSubscriptionDetailsLoading = (state) =>
  selectCustomerSubscriptionState(state)?.loading?.details ?? false;

export const selectCustomerSubscriptionDeleteLoading = (state) =>
  selectCustomerSubscriptionState(state)?.loading?.delete ?? false;

export const selectCustomerSubscriptionActivateLoading = (state) =>
  selectCustomerSubscriptionState(state)?.loading?.activate ?? false;

export const selectCustomerSubscriptionCancelLoading = (state) =>
  selectCustomerSubscriptionState(state)?.loading?.cancel ?? false;

export const selectCustomerSubscriptionSuspendLoading = (state) =>
  selectCustomerSubscriptionState(state)?.loading?.suspend ?? false;

// -----------------------------------------------------------------------------
// Errors
// -----------------------------------------------------------------------------

export const selectCustomerSubscriptionError = (state) =>
  selectCustomerSubscriptionState(state)?.error ?? {};

export const selectCustomerSubscriptionListError = (state) =>
  selectCustomerSubscriptionState(state)?.error?.list ?? null;

export const selectCustomerSubscriptionCreateError = (state) =>
  selectCustomerSubscriptionState(state)?.error?.create ?? null;

export const selectCustomerSubscriptionDetailsError = (state) =>
  selectCustomerSubscriptionState(state)?.error?.details ?? null;

export const selectCustomerSubscriptionDeleteError = (state) =>
  selectCustomerSubscriptionState(state)?.error?.delete ?? null;

export const selectCustomerSubscriptionActivateError = (state) =>
  selectCustomerSubscriptionState(state)?.error?.activate ?? null;

export const selectCustomerSubscriptionCancelError = (state) =>
  selectCustomerSubscriptionState(state)?.error?.cancel ?? null;

export const selectCustomerSubscriptionSuspendError = (state) =>
  selectCustomerSubscriptionState(state)?.error?.suspend ?? null;
