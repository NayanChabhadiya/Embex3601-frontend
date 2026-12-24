import { useEffect, useRef, useState } from "react";
import { useDispatch, useSelector } from "react-redux";

import { refreshAuthToken } from "../store/auth.thunks.js";
import { selectIsAuthenticated } from "../store/auth.selectors.js";

import { initializeActiveAccount } from "../../../active-account/store/active-account.bootstrap.js";
import {
  selectActiveAccountId,
  selectActiveAccountState,
} from "../../../active-account/store/active-account.selectors.js";

import { ACTIVE_ACCOUNT_STATUS } from "../../../active-account/constants/active-account.constants.js";

import { fetchCurrentSubscriptionEntitlement } from "../../../subscription-entitlement/store/subscription-entitlement.thunks.js";

function AuthBootstrap({ children }) {
  const dispatch = useDispatch();

  const initialized = useRef(false);

  const isAuthenticated = useSelector(selectIsAuthenticated);
  const activeAccountId = useSelector(selectActiveAccountId);
  const activeAccountState = useSelector(selectActiveAccountState);

  const isActiveAccountInitializing = activeAccountState?.initializing ?? false;

  const [isBootstrapping, setIsBootstrapping] = useState(true);

  // ---------------------------------------------------------------------------
  // Restore Authentication Session
  // ---------------------------------------------------------------------------

  useEffect(() => {
    if (initialized.current) return;

    initialized.current = true;

    const restoreSession = async () => {
      try {
        await dispatch(refreshAuthToken()).unwrap();
      } catch {
        // No valid refresh cookie or session.
        // User remains unauthenticated.
      } finally {
        setIsBootstrapping(false);
      }
    };

    restoreSession();
  }, [dispatch]);

  // ---------------------------------------------------------------------------
  // Initialize Active Account
  // ---------------------------------------------------------------------------

  useEffect(() => {
    if (isBootstrapping || !isAuthenticated) return;

    dispatch(initializeActiveAccount());
  }, [dispatch, isAuthenticated, isBootstrapping]);

  // ---------------------------------------------------------------------------
  // Fetch Active Account Subscription Entitlement
  // ---------------------------------------------------------------------------

  useEffect(() => {
    if (
      isBootstrapping ||
      !isAuthenticated ||
      isActiveAccountInitializing ||
      activeAccountState?.status !== ACTIVE_ACCOUNT_STATUS.SUCCEEDED ||
      activeAccountState?.selectionRequestId ||
      !activeAccountId
    ) {
      return;
    }

    dispatch(fetchCurrentSubscriptionEntitlement(activeAccountId));
  }, [
    dispatch,
    isBootstrapping,
    isAuthenticated,
    isActiveAccountInitializing,
    activeAccountState?.status,
    activeAccountState?.selectionRequestId,
    activeAccountId,
  ]);

  // ---------------------------------------------------------------------------
  // Bootstrap Loading Screen
  // ---------------------------------------------------------------------------

  if (isBootstrapping) {
    return (
      <div
        role="status"
        aria-live="polite"
        style={{
          minHeight: "100vh",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        Loading EMBEX360...
      </div>
    );
  }

  return children;
}

export default AuthBootstrap;
