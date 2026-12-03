const selectSubscriptionEntitlementState = (state) =>
  state.subscriptionEntitlement;

// -----------------------------------------------------------------------------
// Subscription Entitlement Data
// -----------------------------------------------------------------------------

export const selectSubscriptionEntitlement = (state) =>
  selectSubscriptionEntitlementState(state)?.entitlement ?? null;

export const selectSubscriptionEntitlementAccess = (state) =>
  selectSubscriptionEntitlement(state)?.access ?? null;

export const selectSubscriptionEntitlementDenialReason = (state) =>
  selectSubscriptionEntitlement(state)?.denialReason ?? null;

export const selectSubscriptionEntitlementFeatures = (state) =>
  selectSubscriptionEntitlement(state)?.features ?? [];

export const selectSubscriptionEntitlementLimits = (state) =>
  selectSubscriptionEntitlement(state)?.limits ?? {};

export const selectSubscriptionEntitlementStatus = (state) =>
  selectSubscriptionEntitlement(state)?.subscriptionStatus ?? null;

export const selectSubscriptionEntitlementStartsAt = (state) =>
  selectSubscriptionEntitlement(state)?.startsAt ?? null;

export const selectSubscriptionEntitlementEndsAt = (state) =>
  selectSubscriptionEntitlement(state)?.endsAt ?? null;

export const selectSubscriptionEntitlementResolvedAt = (state) =>
  selectSubscriptionEntitlement(state)?.resolvedAt ?? null;

// -----------------------------------------------------------------------------
// Access Status
// -----------------------------------------------------------------------------

export const selectHasSubscriptionEntitlement = (state) =>
  selectSubscriptionEntitlementAccess(state) === "GRANTED";

export const selectSubscriptionEntitlementDenied = (state) =>
  selectSubscriptionEntitlementAccess(state) === "DENIED";

// -----------------------------------------------------------------------------
// Loading
// -----------------------------------------------------------------------------

export const selectSubscriptionEntitlementLoading = (state) =>
  selectSubscriptionEntitlementState(state)?.loading ?? false;

// -----------------------------------------------------------------------------
// Errors
// -----------------------------------------------------------------------------

export const selectSubscriptionEntitlementError = (state) =>
  selectSubscriptionEntitlementState(state)?.error ?? null;
