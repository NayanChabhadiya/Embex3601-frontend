import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useSelector } from "react-redux";

import { selectIsAuthenticated } from "../modules/identity/auth/store/auth.selectors.js";

function PublicRoutes() {
  const location = useLocation();

  const isAuthenticated = useSelector(selectIsAuthenticated);

  if (isAuthenticated) {
    const redirectTo = location.state?.from?.pathname || "/";

    return <Navigate to={redirectTo} replace />;
  }

  return <Outlet />;
}

export default PublicRoutes;
