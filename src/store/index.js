import { configureStore } from "@reduxjs/toolkit";

import authReducer from "../modules/identity/auth/store/auth.slice.js";
import platformAdminReducer from "../modules/platform-admin/store/platform-admin.slice.js";
import profileReducer from "../modules/profile/store/profile.slice.js";

import { configureAuthRuntime } from "../services/api/auth-runtime.js";

const store = configureStore({
  reducer: {
    auth: authReducer,
    platformAdmin: platformAdminReducer,
    profile: profileReducer,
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
