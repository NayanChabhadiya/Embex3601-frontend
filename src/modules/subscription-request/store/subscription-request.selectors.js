const selectSubscriptionRequestState = (state) => state.subscriptionRequest;

// -----------------------------------------------------------------------------
// Subscription Request Data
// -----------------------------------------------------------------------------

export const selectSubscriptionRequests = (state) =>
  selectSubscriptionRequestState(state)?.subscriptionRequests ?? [];

export const selectAdminSubscriptionRequests = (state) =>
  selectSubscriptionRequestState(state)?.adminSubscriptionRequests ?? [];

export const selectSelectedSubscriptionRequest = (state) =>
  selectSubscriptionRequestState(state)?.selectedSubscriptionRequest ?? null;

// -----------------------------------------------------------------------------
// Pagination
// -----------------------------------------------------------------------------

export const selectSubscriptionRequestPagination = (state) =>
  selectSubscriptionRequestState(state)?.pagination?.customer ?? null;

export const selectAdminSubscriptionRequestPagination = (state) =>
  selectSubscriptionRequestState(state)?.pagination?.admin ?? null;

// -----------------------------------------------------------------------------
// Loading
// -----------------------------------------------------------------------------

export const selectSubscriptionRequestLoading = (state) =>
  selectSubscriptionRequestState(state)?.loading ?? {};

export const selectSubscriptionRequestCreateLoading = (state) =>
  selectSubscriptionRequestState(state)?.loading?.create ?? false;

export const selectSubscriptionRequestListLoading = (state) =>
  selectSubscriptionRequestState(state)?.loading?.list ?? false;

export const selectSubscriptionRequestDetailsLoading = (state) =>
  selectSubscriptionRequestState(state)?.loading?.details ?? false;

export const selectAdminSubscriptionRequestListLoading = (state) =>
  selectSubscriptionRequestState(state)?.loading?.adminList ?? false;

export const selectSubscriptionRequestApproveLoading = (state) =>
  selectSubscriptionRequestState(state)?.loading?.approve ?? false;

export const selectSubscriptionRequestRejectLoading = (state) =>
  selectSubscriptionRequestState(state)?.loading?.reject ?? false;

// -----------------------------------------------------------------------------
// Errors
// -----------------------------------------------------------------------------

export const selectSubscriptionRequestError = (state) =>
  selectSubscriptionRequestState(state)?.error ?? {};

export const selectSubscriptionRequestCreateError = (state) =>
  selectSubscriptionRequestState(state)?.error?.create ?? null;

export const selectSubscriptionRequestListError = (state) =>
  selectSubscriptionRequestState(state)?.error?.list ?? null;

export const selectSubscriptionRequestDetailsError = (state) =>
  selectSubscriptionRequestState(state)?.error?.details ?? null;

export const selectAdminSubscriptionRequestListError = (state) =>
  selectSubscriptionRequestState(state)?.error?.adminList ?? null;

export const selectSubscriptionRequestApproveError = (state) =>
  selectSubscriptionRequestState(state)?.error?.approve ?? null;

export const selectSubscriptionRequestRejectError = (state) =>
  selectSubscriptionRequestState(state)?.error?.reject ?? null;
