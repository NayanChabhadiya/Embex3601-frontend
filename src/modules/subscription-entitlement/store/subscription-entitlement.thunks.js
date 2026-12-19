import { createAsyncThunk } from "@reduxjs/toolkit";

import subscriptionEntitlementService from "../services/subscription-entitlement.service.js";

// -----------------------------------------------------------------------------
// Subscription Entitlement Thunks
// -----------------------------------------------------------------------------

// Get Current Account Subscription Entitlement
export const fetchCurrentSubscriptionEntitlement = createAsyncThunk(
  "subscriptionEntitlement/fetchCurrentSubscriptionEntitlement",
  async (accountId, { rejectWithValue }) => {
    try {
      if (
        !accountId ||
        typeof accountId !== "string" ||
        !/^[a-f\d]{24}$/i.test(accountId)
      ) {
        return rejectWithValue({
          message: "A valid Account ID is required.",
        });
      }

      return await subscriptionEntitlementService.getCurrentSubscriptionEntitlement(
        accountId,
      );
    } catch (error) {
      return rejectWithValue(
        error?.response?.data || {
          message: "Failed to fetch subscription entitlements.",
        },
      );
    }
  },
);
