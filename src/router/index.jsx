import { createBrowserRouter } from "react-router-dom";

import AppLayout from "../components/layout/AppLayout.jsx";

import Register from "../modules/identity/auth/pages/register/Register.jsx";
import VerifyEmail from "../modules/identity/auth/pages/verify-email/VerifyEmail.jsx";
import Login from "../modules/identity/auth/pages/login/Login.jsx";

import { NotFound } from "../modules/public/pages/not-found";

import PublicRoutes from "./PublicRoutes.jsx";
import ProtectedRoutes from "./ProtectedRoutes.jsx";
import PlatformAdminRoute from "./PlatformAdminRoute.jsx";
import CustomerRoute from "./CustomerRoute.jsx";

import Dashboard from "../dashboard/customer/Dashboard.jsx";
import ProfilePage from "../modules/profile/ProfilePage.jsx";
import PlatformAdminProfilePage from "../modules/platform-admin/pages/PlatformAdminProfilePage.jsx";
import TrialConfigurationPage from "../modules/trial-configuration/pages/TrialConfigurationPage.jsx";

import AccountPage from "../modules/account/pages/AccountPage.jsx";
import RolePage from "../modules/role/pages/RolePage.jsx";
import RolePermissionPage from "../modules/role-permission/pages/RolePermissionPage.jsx";
import AccountMembershipPage from "../modules/account-membership/pages/AccountMembershipPage.jsx";

import FeaturePage from "../modules/feature/pages/FeaturePage.jsx";
import SubscriptionPlanPage from "../modules/subscription-plan/pages/SubscriptionPlanPage.jsx";
import AvailableSubscriptionPlansPage from "../modules/subscription-plan/pages/AvailableSubscriptionPlansPage.jsx";
import PlanFeaturePage from "../modules/plan-feature/pages/PlanFeaturePage.jsx";
import CustomerSubscriptionPage from "../modules/customer-subscription/pages/CustomerSubscriptionPage.jsx";
import MySubscriptionRequestsPage from "../modules/subscription-request/pages/MySubscriptionRequestsPage.jsx";
import SubscriptionRequestManagementPage from "../modules/subscription-request/pages/SubscriptionRequestManagementPage.jsx";
import MySubscriptionsPage from "../modules/customer-subscription/pages/MySubscriptionsPage.jsx";
import PermissionPage from "../modules/permission/pages/PermissionPage.jsx";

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
          {
            path: "/available-subscription-plans",
            element: <AvailableSubscriptionPlansPage />,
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
                element: <AccountPage />,
              },
              {
                path: "/roles",
                element: <RolePage />,
              },
              {
                path: "/role-permissions",
                element: <RolePermissionPage />,
              },
              {
                path: "/account-memberships",
                element: <AccountMembershipPage />,
              },
              {
                path: "/my-subscriptions",
                element: <MySubscriptionsPage />,
              },
              {
                path: "/my-subscription-requests",
                element: <MySubscriptionRequestsPage />,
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
                path: "/features",
                element: <FeaturePage />,
              },
              {
                path: "/permissions",
                element: <PermissionPage />,
              },
              {
                path: "/trial-configurations",
                element: <TrialConfigurationPage />,
              },
              {
                path: "/subscription-plans",
                element: <SubscriptionPlanPage />,
              },
              {
                path: "/plan-features",
                element: <PlanFeaturePage />,
              },
              {
                path: "/customer-subscriptions",
                element: <CustomerSubscriptionPage />,
              },
              {
                path: "/subscription-requests",
                element: <SubscriptionRequestManagementPage />,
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
