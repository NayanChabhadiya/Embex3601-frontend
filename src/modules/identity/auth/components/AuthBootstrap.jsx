import { useEffect, useRef, useState } from "react";
import { useDispatch, useSelector } from "react-redux";

import { refreshAuthToken } from "../store/auth.thunks.js";
import { selectIsAuthenticated } from "../store/auth.selectors.js";

import { initializeActiveAccount } from "../../../active-account/store/active-account.bootstrap.js";
import { selectActiveAccountId } from "../../../active-account/store/active-account.selectors.js";

import { fetchCurrentSubscriptionEntitlement } from "../../../subscription-entitlement/store/subscription-entitlement.thunks.js";

function AuthBootstrap({ children }) {
  const dispatch = useDispatch();

  const initialized = useRef(false);

  const isAuthenticated = useSelector(selectIsAuthenticated);
  const activeAccountId = useSelector(selectActiveAccountId);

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
    if (!isAuthenticated || !activeAccountId) return;

    dispatch(fetchCurrentSubscriptionEntitlement(activeAccountId));
  }, [dispatch, isAuthenticated, activeAccountId]);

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
