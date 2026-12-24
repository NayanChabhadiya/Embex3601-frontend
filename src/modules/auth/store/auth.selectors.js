import { AUTH_REQUEST_STATUS } from "../constants/auth.constants.js";

// -----------------------------------------------------------------------------
// Registration Selectors
// -----------------------------------------------------------------------------

export const selectRegistrationState = (state) => state.auth.registration;

export const selectRegistrationStatus = (state) =>
  state.auth.registration.status;

export const selectRegistrationLoading = (state) =>
  state.auth.registration.status === AUTH_REQUEST_STATUS.LOADING;

export const selectRegistrationSuccess = (state) =>
  state.auth.registration.status === AUTH_REQUEST_STATUS.SUCCEEDED;

export const selectRegistrationError = (state) => state.auth.registration.error;

export const selectRegistrationErrorCode = (state) =>
  state.auth.registration.errorCode;

export const selectRegistrationErrorDetails = (state) =>
  state.auth.registration.details;

// -----------------------------------------------------------------------------
// Email Verification Selectors
// -----------------------------------------------------------------------------

export const selectEmailVerificationState = (state) =>
  state.auth.emailVerification;

export const selectEmailVerificationStatus = (state) =>
  state.auth.emailVerification.status;

export const selectEmailVerificationLoading = (state) =>
  state.auth.emailVerification.status === AUTH_REQUEST_STATUS.LOADING;

export const selectEmailVerificationSuccess = (state) =>
  state.auth.emailVerification.status === AUTH_REQUEST_STATUS.SUCCEEDED;

export const selectEmailVerificationError = (state) =>
  state.auth.emailVerification.error;

export const selectEmailVerificationErrorCode = (state) =>
  state.auth.emailVerification.errorCode;

// -----------------------------------------------------------------------------
// Login Selectors
// -----------------------------------------------------------------------------

export const selectLoginState = (state) => state.auth.login;

export const selectLoginStatus = (state) => state.auth.login.status;

export const selectLoginLoading = (state) =>
  state.auth.login.status === AUTH_REQUEST_STATUS.LOADING;

export const selectLoginSuccess = (state) =>
  state.auth.login.status === AUTH_REQUEST_STATUS.SUCCEEDED;

export const selectLoginError = (state) => state.auth.login.error;

export const selectLoginErrorCode = (state) => state.auth.login.errorCode;

// -----------------------------------------------------------------------------
// Session Selectors
// -----------------------------------------------------------------------------

export const selectAuthSession = (state) => state.auth.session;

export const selectAccessToken = (state) => state.auth.session.accessToken;

export const selectCurrentUser = (state) => state.auth.session.user;

export const selectIsAuthenticated = (state) =>
  state.auth.session.isAuthenticated;

export const selectSessionStatus = (state) => state.auth.session.status;

export const selectSessionLoading = (state) =>
  state.auth.session.status === AUTH_REQUEST_STATUS.LOADING;

export const selectSessionError = (state) => state.auth.session.error;

export const selectSessionExpiresAt = (state) => state.auth.session.expiresAt;

// -----------------------------------------------------------------------------
// Logout Selectors
// -----------------------------------------------------------------------------

export const selectLogoutState = (state) => state.auth.logout;

export const selectLogoutLoading = (state) =>
  state.auth.logout.status === AUTH_REQUEST_STATUS.LOADING;

export const selectLogoutError = (state) => state.auth.logout.error;

// -----------------------------------------------------------------------------
// Current User Selectors
// -----------------------------------------------------------------------------

export const selectCurrentUserStatus = (state) => state.auth.currentUser.status;

export const selectCurrentUserLoading = (state) =>
  state.auth.currentUser.status === AUTH_REQUEST_STATUS.LOADING;

export const selectCurrentUserError = (state) => state.auth.currentUser.error;
