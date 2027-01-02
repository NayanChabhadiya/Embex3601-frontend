import { configureStore } from "@reduxjs/toolkit";

import authReducer from "../modules/auth/store/auth.slice.js";
import { configureAuthRuntime } from "../services/api/auth-runtime.js";

import platformAdminReducer from "../modules/platform-admin/store/platform-admin.slice.js";
import profileReducer from "../modules/profile/store/profile.slice.js";
import accountReducer from "../modules/account/store/account.slice.js";
import accountMembershipReducer from "../modules/account-membership/store/account-membership.slice.js";
import trialManagementReducer from "../modules/trial-management/store/trial-management.slice.js";
import featureReducer from "../modules/feature/store/feature.slice.js";

const store = configureStore({
  reducer: {
    auth: authReducer,
    platformAdmin: platformAdminReducer,
    profile: profileReducer,
    account: accountReducer,
    accountMembership: accountMembershipReducer,
    trialManagement: trialManagementReducer,
    feature: featureReducer,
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
