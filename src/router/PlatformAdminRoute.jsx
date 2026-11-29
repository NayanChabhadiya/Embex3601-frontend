import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useSelector } from "react-redux";

import {
  selectCurrentUser,
  selectIsAuthenticated,
} from "../modules/identity/auth/store/auth.selectors.js";

import { AUTH_USER_TYPE } from "../modules/identity/auth/constants/auth.constants.js";

function PlatformAdminRoute() {
  const location = useLocation();

  const user = useSelector(selectCurrentUser);
  const isAuthenticated = useSelector(selectIsAuthenticated);

  if (!isAuthenticated || !user) {
    return <Navigate to="/login" replace state={{ from: location }} />;
  }

  if (user.type !== AUTH_USER_TYPE.PLATFORM_ADMIN) {
    return <Navigate to="/" replace />;
  }

  return <Outlet />;
}

export default PlatformAdminRoute;
