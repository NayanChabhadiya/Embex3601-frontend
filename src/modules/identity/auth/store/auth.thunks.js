import { createAsyncThunk } from "@reduxjs/toolkit";

import AuthService from "../services/auth.service.js";
import { AUTH_MESSAGES } from "../constants/auth.messages.js";

// -----------------------------------------------------------------------------
// Error Handler
// -----------------------------------------------------------------------------

const getErrorPayload = (error, fallbackMessage) => {
  const responseData = error?.response?.data;

  return {
    message: responseData?.message || fallbackMessage,
    errorCode: responseData?.errorCode || "REQUEST_FAILED",
    statusCode: responseData?.statusCode || null,
    details: Array.isArray(responseData?.details) ? responseData.details : [],
  };
};

// -----------------------------------------------------------------------------
// Customer Registration
// -----------------------------------------------------------------------------

export const registerUser = createAsyncThunk(
  "auth/registerUser",
  async (payload, { rejectWithValue }) => {
    try {
      return await AuthService.register(payload);
    } catch (error) {
      return rejectWithValue(
        getErrorPayload(error, AUTH_MESSAGES.REGISTRATION_FAILED),
      );
    }
  },
);

// -----------------------------------------------------------------------------
// Email Verification
// -----------------------------------------------------------------------------

export const verifyUserEmail = createAsyncThunk(
  "auth/verifyUserEmail",
  async (token, { rejectWithValue }) => {
    try {
      return await AuthService.verifyEmail(token);
    } catch (error) {
      return rejectWithValue(
        getErrorPayload(error, AUTH_MESSAGES.EMAIL_VERIFICATION_FAILED),
      );
    }
  },
);

// -----------------------------------------------------------------------------
// Login
// -----------------------------------------------------------------------------

export const loginUser = createAsyncThunk(
  "auth/loginUser",
  async (payload, { rejectWithValue }) => {
    try {
      return await AuthService.login(payload);
    } catch (error) {
      return rejectWithValue(
        getErrorPayload(error, AUTH_MESSAGES.LOGIN_FAILED || "Login failed."),
      );
    }
  },
);

// -----------------------------------------------------------------------------
// Refresh Access Token
// -----------------------------------------------------------------------------

export const refreshAuthToken = createAsyncThunk(
  "auth/refreshAuthToken",
  async (_, { rejectWithValue }) => {
    try {
      return await AuthService.refresh();
    } catch (error) {
      return rejectWithValue(
        getErrorPayload(
          error,
          AUTH_MESSAGES.REFRESH_FAILED || "Session refresh failed.",
        ),
      );
    }
  },
);

// -----------------------------------------------------------------------------
// Logout Current Session
// -----------------------------------------------------------------------------

export const logoutUser = createAsyncThunk(
  "auth/logoutUser",
  async (_, { rejectWithValue }) => {
    try {
      return await AuthService.logout();
    } catch (error) {
      return rejectWithValue(
        getErrorPayload(error, AUTH_MESSAGES.LOGOUT_FAILED || "Logout failed."),
      );
    }
  },
);

// -----------------------------------------------------------------------------
// Logout All Sessions
// -----------------------------------------------------------------------------

export const logoutAllSessions = createAsyncThunk(
  "auth/logoutAllSessions",
  async (_, { rejectWithValue }) => {
    try {
      return await AuthService.logoutAll();
    } catch (error) {
      return rejectWithValue(
        getErrorPayload(
          error,
          AUTH_MESSAGES.LOGOUT_ALL_FAILED || "Logout from all sessions failed.",
        ),
      );
    }
  },
);

// -----------------------------------------------------------------------------
// Current Authenticated User
// -----------------------------------------------------------------------------

export const fetchCurrentUser = createAsyncThunk(
  "auth/fetchCurrentUser",
  async (_, { rejectWithValue }) => {
    try {
      return await AuthService.me();
    } catch (error) {
      return rejectWithValue(
        getErrorPayload(
          error,
          AUTH_MESSAGES.USER_FETCH_FAILED || "Unable to fetch current user.",
        ),
      );
    }
  },
);
