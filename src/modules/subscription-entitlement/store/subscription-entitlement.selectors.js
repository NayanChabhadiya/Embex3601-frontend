const EMPTY_ARRAY = Object.freeze([]);
const EMPTY_OBJECT = Object.freeze({});

const selectSubscriptionEntitlementState = (state) =>
  state.subscriptionEntitlement;

// -----------------------------------------------------------------------------
// Account Context
// -----------------------------------------------------------------------------

export const selectSubscriptionEntitlementAccountId = (state) =>
  selectSubscriptionEntitlementState(state)?.accountId ?? null;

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
  selectSubscriptionEntitlement(state)?.features ?? EMPTY_ARRAY;

export const selectSubscriptionEntitlementLimits = (state) =>
  selectSubscriptionEntitlement(state)?.limits ?? EMPTY_OBJECT;

export const selectSubscriptionEntitlementStatus = (state) =>
  selectSubscriptionEntitlement(state)?.subscriptionStatus ?? null;

export const selectSubscriptionEntitlementStartsAt = (state) =>
  selectSubscriptionEntitlement(state)?.startsAt ?? null;

export const selectSubscriptionEntitlementExpiresAt = (state) =>
  selectSubscriptionEntitlement(state)?.expiresAt ?? null;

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

export const selectSubscriptionEntitlementType = (state) =>
  selectSubscriptionEntitlement(state)?.entitlementType ?? null;
