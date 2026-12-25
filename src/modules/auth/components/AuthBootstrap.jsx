import { useEffect, useRef, useState } from "react";
import { useDispatch, useSelector } from "react-redux";

import { refreshAuthToken } from "../store/auth.thunks.js";
import { selectIsAuthenticated } from "../store/auth.selectors.js";

function AuthBootstrap({ children }) {
  const dispatch = useDispatch();

  const initialized = useRef(false);

  const isAuthenticated = useSelector(selectIsAuthenticated);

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
  }, [dispatch, isAuthenticated, isBootstrapping]);

  // ---------------------------------------------------------------------------
  // Fetch Active Account Subscription Entitlement
  // ---------------------------------------------------------------------------

  useEffect(() => {
    if (isBootstrapping || !isAuthenticated) {
      return;
    }
  }, [dispatch, isBootstrapping, isAuthenticated]);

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
