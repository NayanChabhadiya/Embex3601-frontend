import { configureStore } from "@reduxjs/toolkit";

import authReducer from "../modules/identity/auth/store/auth.slice.js";
import { configureAuthRuntime } from "../services/api/auth-runtime.js";

import platformAdminReducer from "../modules/platform-admin/store/platform-admin.slice.js";
import profileReducer from "../modules/profile/store/profile.slice.js";
import featureReducer from "../modules/feature/store/feature.slice.js";
import subscriptionPlanReducer from "../modules/subscription-plan/store/subscription-plan.slice.js";
import planFeatureReducer from "../modules/plan-feature/store/plan-feature.slice.js";
import customerSubscriptionReducer from "../modules/customer-subscription/store/customer-subscription.slice.js";
import subscriptionRequestReducer from "../modules/subscription-request/store/subscription-request.slice.js";
import subscriptionEntitlementReducer from "../modules/subscription-entitlement/store/subscription-entitlement.slice.js";

import trialConfigurationReducer from "../modules/trial-configuration/store/trial-configuration.slice.js";
import accountReducer from "../modules/account/store/account.slice.js";
import activeAccountReducer from "../modules/active-account/store/active-account.slice.js";
import accountMembershipReducer from "../modules/account-membership/store/account-membership.slice.js";

import roleReducer from "../modules/role/store/role.slice.js";
import permissionReducer from "../modules/permission/store/permission.slice.js";
import rolePermissionReducer from "../modules/role-permission/store/role-permission.slice.js";

const store = configureStore({
  reducer: {
    auth: authReducer,
    platformAdmin: platformAdminReducer,
    profile: profileReducer,
    feature: featureReducer,
    subscriptionPlan: subscriptionPlanReducer,
    planFeature: planFeatureReducer,
    customerSubscription: customerSubscriptionReducer,
    subscriptionRequest: subscriptionRequestReducer,
    subscriptionEntitlement: subscriptionEntitlementReducer,

    trialConfiguration: trialConfigurationReducer,
    account: accountReducer,
    activeAccount: activeAccountReducer,
    accountMembership: accountMembershipReducer,

    role: roleReducer,
    permission: permissionReducer,
    rolePermission: rolePermissionReducer,
  },

  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: true,
    }),

  devTools: import.meta.env.DEV,
});

configureAuthRuntime({
  getToken: () => store.getState().auth.session.accessToken,

  setToken: (accessToken) => {
    store.dispatch({
      type: "auth/setAccessToken",
      payload: accessToken,
    });
  },

  clearSession: () => {
    store.dispatch({
      type: "auth/clearAuthSession",
    });
  },
});

export default store;
