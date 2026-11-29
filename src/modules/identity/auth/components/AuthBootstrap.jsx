import { useEffect, useRef, useState } from "react";
import { useDispatch } from "react-redux";

import { refreshAuthToken } from "../store/auth.thunks.js";

function AuthBootstrap({ children }) {
  const dispatch = useDispatch();

  const initialized = useRef(false);
  const [isBootstrapping, setIsBootstrapping] = useState(true);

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
