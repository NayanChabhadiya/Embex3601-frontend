import { createBrowserRouter } from "react-router-dom";

import AppLayout from "../components/layout/AppLayout.jsx";

import Register from "../modules/auth/pages/register/Register.jsx";
import VerifyEmail from "../modules/auth/pages/verify-email/VerifyEmail.jsx";
import Login from "../modules/auth/pages/login/Login.jsx";

import { NotFound } from "../modules/public/pages/not-found";

import PublicRoutes from "./PublicRoutes.jsx";
import ProtectedRoutes from "./ProtectedRoutes.jsx";
import PlatformAdminRoute from "./PlatformAdminRoute.jsx";
import CustomerRoute from "./CustomerRoute.jsx";

import Dashboard from "../dashboard/customer/Dashboard.jsx";
import ProfilePage from "../modules/profile/ProfilePage.jsx";
import AccountsPage from "../modules/account/pages/AccountsPage.jsx";
import AccountMembershipPage from "../modules/account-membership/pages/AccountMembershipPage.jsx";
import PlatformAdminProfilePage from "../modules/platform-admin/pages/PlatformAdminProfilePage.jsx";
import TrialConfigurationsPage from "../modules/trial-management/pages/TrialConfigurationsPage.jsx";
import TrialAllocationsPage from "../modules/trial-management/pages/TrialAllocationsPage.jsx";
import PlatformAdminAccountsPage from "../modules/platform-admin/pages/PlatformAdminAccountsPage.jsx";
import FeaturesPage from "../modules/feature/pages/FeaturesPage.jsx";

const router = createBrowserRouter([
  // PUBLIC ROUTES
  {
    element: <PublicRoutes />,
    children: [
      {
        path: "/register",
        element: <Register />,
      },
      {
        path: "/verify-email",
        element: <VerifyEmail />,
      },
      {
        path: "/login",
        element: <Login />,
      },
    ],
  },

  // AUTHENTICATED ROUTES
  {
    element: <ProtectedRoutes />,
    children: [
      // Common authenticated application routes
      {
        element: <AppLayout />,
        children: [
          {
            path: "/",
            element: <Dashboard />,
          },
          {
            path: "/profile",
            element: <ProfilePage />,
          },
        ],
      },

      // Customer-only routes
      {
        element: <CustomerRoute />,
        children: [
          {
            element: <AppLayout />,
            children: [
              {
                path: "/accounts",
                element: <AccountsPage />,
              },
              {
                path: "/accounts/:accountId/memberships",
                element: <AccountMembershipPage />,
              },
            ],
          },
        ],
      },

      // Platform Admin routes
      {
        element: <PlatformAdminRoute />,
        children: [
          {
            element: <AppLayout />,
            children: [
              {
                path: "/platform-admin",
                element: <PlatformAdminProfilePage />,
              },
              {
                path: "/platform-admin/accounts",
                element: <PlatformAdminAccountsPage />,
              },
              {
                path: "/platform-admin/features",
                element: <FeaturesPage />,
              },
              {
                path: "/platform-admin/trial-configurations",
                element: <TrialConfigurationsPage />,
              },
              {
                path: "/platform-admin/trial-allocations",
                element: <TrialAllocationsPage />,
              },
            ],
          },
        ],
      },
    ],
  },

  // NOT FOUND
  {
    path: "*",
    element: <NotFound />,
  },
]);

export default router;
