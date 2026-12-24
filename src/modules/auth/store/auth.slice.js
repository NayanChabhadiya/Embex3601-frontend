import { createSlice } from "@reduxjs/toolkit";

import {
  registerUser,
  verifyUserEmail,
  loginUser,
  refreshAuthToken,
  logoutUser,
  logoutAllSessions,
  fetchCurrentUser,
} from "./auth.thunks.js";

import { AUTH_REQUEST_STATUS } from "../constants/auth.constants.js";

// -----------------------------------------------------------------------------
// Initial State
// -----------------------------------------------------------------------------

const initialState = {
  registration: {
    status: AUTH_REQUEST_STATUS.IDLE,
    message: null,
    error: null,
    errorCode: null,
    details: [],
  },

  emailVerification: {
    status: AUTH_REQUEST_STATUS.IDLE,
    message: null,
    error: null,
    errorCode: null,
  },

  login: {
    status: AUTH_REQUEST_STATUS.IDLE,
    error: null,
    errorCode: null,
  },

  session: {
    accessToken: null,
    user: null,
    isAuthenticated: false,
    status: AUTH_REQUEST_STATUS.IDLE,
    error: null,
    errorCode: null,
    expiresAt: null,
  },

  logout: {
    status: AUTH_REQUEST_STATUS.IDLE,
    error: null,
  },

  currentUser: {
    status: AUTH_REQUEST_STATUS.IDLE,
    error: null,
  },
};

// -----------------------------------------------------------------------------
// Auth Slice
// -----------------------------------------------------------------------------

const authSlice = createSlice({
  name: "auth",
  initialState,

  reducers: {
    resetRegistrationState: (state) => {
      state.registration = { ...initialState.registration };
    },

    resetEmailVerificationState: (state) => {
      state.emailVerification = {
        ...initialState.emailVerification,
      };
    },

    resetLoginState: (state) => {
      state.login = { ...initialState.login };
    },

    setAccessToken: (state, action) => {
      state.session.accessToken = action.payload;
      state.session.isAuthenticated = Boolean(action.payload);
    },

    clearAuthSession: (state) => {
      state.session = { ...initialState.session };
      state.login = { ...initialState.login };
      state.currentUser = { ...initialState.currentUser };
      state.logout = { ...initialState.logout };
    },

    resetAuthState: () => ({ ...initialState }),
  },

  extraReducers: (builder) => {
    // -------------------------------------------------------------------------
    // Customer Registration
    // -------------------------------------------------------------------------

    builder
      .addCase(registerUser.pending, (state) => {
        state.registration.status = AUTH_REQUEST_STATUS.LOADING;
        state.registration.message = null;
        state.registration.error = null;
        state.registration.errorCode = null;
        state.registration.details = [];
      })

      .addCase(registerUser.fulfilled, (state, action) => {
        state.registration.status = AUTH_REQUEST_STATUS.SUCCEEDED;
        state.registration.message = action.payload?.message ?? null;
        state.registration.error = null;
        state.registration.errorCode = null;
        state.registration.details = [];
      })

      .addCase(registerUser.rejected, (state, action) => {
        state.registration.status = AUTH_REQUEST_STATUS.FAILED;
        state.registration.message = null;
        state.registration.error =
          action.payload?.message || action.error?.message || null;
        state.registration.errorCode =
          action.payload?.errorCode || "REQUEST_FAILED";
        state.registration.details = action.payload?.details || [];
      });

    // -------------------------------------------------------------------------
    // Email Verification
    // -------------------------------------------------------------------------

    builder
      .addCase(verifyUserEmail.pending, (state) => {
        state.emailVerification.status = AUTH_REQUEST_STATUS.LOADING;
        state.emailVerification.message = null;
        state.emailVerification.error = null;
        state.emailVerification.errorCode = null;
      })

      .addCase(verifyUserEmail.fulfilled, (state, action) => {
        state.emailVerification.status = AUTH_REQUEST_STATUS.SUCCEEDED;
        state.emailVerification.message = action.payload?.message ?? null;
        state.emailVerification.error = null;
        state.emailVerification.errorCode = null;
      })

      .addCase(verifyUserEmail.rejected, (state, action) => {
        state.emailVerification.status = AUTH_REQUEST_STATUS.FAILED;
        state.emailVerification.message = null;
        state.emailVerification.error =
          action.payload?.message || action.error?.message || null;
        state.emailVerification.errorCode =
          action.payload?.errorCode || "REQUEST_FAILED";
      });

    // -------------------------------------------------------------------------
    // Login
    // -------------------------------------------------------------------------

    builder
      .addCase(loginUser.pending, (state) => {
        state.login.status = AUTH_REQUEST_STATUS.LOADING;
        state.login.error = null;
        state.login.errorCode = null;
      })

      .addCase(loginUser.fulfilled, (state, action) => {
        const data = action.payload?.data;

        state.login.status = AUTH_REQUEST_STATUS.SUCCEEDED;
        state.login.error = null;
        state.login.errorCode = null;

        state.session.accessToken = data?.accessToken ?? null;
        state.session.user = data?.user ?? null;
        state.session.expiresAt = data?.expiresAt ?? null;
        state.session.isAuthenticated = Boolean(data?.accessToken);
        state.session.status = AUTH_REQUEST_STATUS.SUCCEEDED;
        state.session.error = null;
        state.session.errorCode = null;
      })

      .addCase(loginUser.rejected, (state, action) => {
        state.login.status = AUTH_REQUEST_STATUS.FAILED;
        state.login.error =
          action.payload?.message || action.error?.message || null;
        state.login.errorCode = action.payload?.errorCode || "LOGIN_FAILED";
      });

    // -------------------------------------------------------------------------
    // Refresh Access Token
    // -------------------------------------------------------------------------

    builder
      .addCase(refreshAuthToken.pending, (state) => {
        state.session.status = AUTH_REQUEST_STATUS.LOADING;
        state.session.error = null;
        state.session.errorCode = null;
      })

      .addCase(refreshAuthToken.fulfilled, (state, action) => {
        const data = action.payload?.data;

        state.session.accessToken = data?.accessToken ?? null;
        state.session.user = data?.user ?? null;
        state.session.expiresAt = data?.expiresAt ?? null;
        state.session.isAuthenticated = Boolean(data?.accessToken);
        state.session.status = AUTH_REQUEST_STATUS.SUCCEEDED;
        state.session.error = null;
        state.session.errorCode = null;
      })

      .addCase(refreshAuthToken.rejected, (state, action) => {
        state.session = {
          ...initialState.session,
          status: AUTH_REQUEST_STATUS.FAILED,
          error: action.payload?.message || action.error?.message || null,
          errorCode: action.payload?.errorCode || "REFRESH_FAILED",
        };
      });

    // -------------------------------------------------------------------------
    // Logout Current Session
    // -------------------------------------------------------------------------

    builder
      .addCase(logoutUser.pending, (state) => {
        state.logout.status = AUTH_REQUEST_STATUS.LOADING;
        state.logout.error = null;
      })

      .addCase(logoutUser.fulfilled, (state) => {
        state.session = { ...initialState.session };
        state.login = { ...initialState.login };
        state.currentUser = { ...initialState.currentUser };
        state.logout = {
          status: AUTH_REQUEST_STATUS.SUCCEEDED,
          error: null,
        };
      })

      .addCase(logoutUser.rejected, (state, action) => {
        state.logout.status = AUTH_REQUEST_STATUS.FAILED;
        state.logout.error =
          action.payload?.message || action.error?.message || null;
      });

    // -------------------------------------------------------------------------
    // Logout All Sessions
    // -------------------------------------------------------------------------

    builder
      .addCase(logoutAllSessions.fulfilled, (state) => {
        state.session = { ...initialState.session };
        state.login = { ...initialState.login };
        state.currentUser = { ...initialState.currentUser };
        state.logout = {
          status: AUTH_REQUEST_STATUS.SUCCEEDED,
          error: null,
        };
      })

      .addCase(logoutAllSessions.rejected, (state, action) => {
        state.logout.status = AUTH_REQUEST_STATUS.FAILED;
        state.logout.error =
          action.payload?.message || action.error?.message || null;
      });

    // -------------------------------------------------------------------------
    // Current User
    // -------------------------------------------------------------------------

    builder
      .addCase(fetchCurrentUser.pending, (state) => {
        state.currentUser.status = AUTH_REQUEST_STATUS.LOADING;
        state.currentUser.error = null;
      })

      .addCase(fetchCurrentUser.fulfilled, (state, action) => {
        state.currentUser.status = AUTH_REQUEST_STATUS.SUCCEEDED;
        state.session.user = action.payload?.data?.user ?? null;
        state.currentUser.error = null;
      })

      .addCase(fetchCurrentUser.rejected, (state, action) => {
        state.currentUser.status = AUTH_REQUEST_STATUS.FAILED;
        state.currentUser.error =
          action.payload?.message || action.error?.message || null;
      });
  },
});

// -----------------------------------------------------------------------------
// Actions
// -----------------------------------------------------------------------------

export const {
  resetRegistrationState,
  resetEmailVerificationState,
  resetLoginState,
  setAccessToken,
  clearAuthSession,
  resetAuthState,
} = authSlice.actions;

// -----------------------------------------------------------------------------
// Reducer
// -----------------------------------------------------------------------------

export default authSlice.reducer;
