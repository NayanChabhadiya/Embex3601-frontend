import { createAsyncThunk } from "@reduxjs/toolkit";

import subscriptionEntitlementService from "../services/subscription-entitlement.service.js";

// -----------------------------------------------------------------------------
// Subscription Entitlement Thunks
// -----------------------------------------------------------------------------

// Get Current Customer Subscription Entitlement
export const fetchCurrentSubscriptionEntitlement = createAsyncThunk(
  "subscriptionEntitlement/fetchCurrentSubscriptionEntitlement",
  async (_, { rejectWithValue }) => {
    try {
      return await subscriptionEntitlementService.getCurrentSubscriptionEntitlement();
    } catch (error) {
      return rejectWithValue(
        error.response?.data || {
          message: "Failed to fetch subscription entitlements.",
        },
      );
    }
  },
);
