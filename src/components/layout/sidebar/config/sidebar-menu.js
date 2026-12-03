export const SIDEBAR_MENU = [
  {
    key: "dashboard",
    type: "item",
    label: "Dashboard",
    path: "/",
    icon: "dashboard",
  },

  {
    key: "platform-admin",
    type: "group",
    label: "Platform Administration",
    access: "platform-admin",
    children: [
      {
        key: "users",
        type: "item",
        label: "Users",
        path: "/users",
        icon: "customers",
        access: "platform-admin",
      },
      {
        key: "features",
        type: "item",
        label: "Features",
        path: "/features",
        icon: "features",
        access: "platform-admin",
      },
      {
        key: "subscription-plans",
        type: "item",
        label: "Subscription Plans",
        path: "/subscription-plans",
        icon: "subscription-plans",
        access: "platform-admin",
      },
      {
        key: "plan-features",
        type: "item",
        label: "Plan Features",
        path: "/plan-features",
        icon: "features",
        access: "platform-admin",
      },
      {
        key: "customer-subscriptions",
        type: "item",
        label: "Customer Subscriptions",
        path: "/customer-subscriptions",
        icon: "subscription-plans",
        access: "platform-admin",
      },
    ],
  },

  {
    key: "customer",
    type: "group",
    label: "My Account",
    access: "customer",
    children: [
      {
        key: "my-subscriptions",
        type: "item",
        label: "My Subscriptions",
        path: "/my-subscriptions",
        icon: "subscription-plans",
        access: "customer",
      },
    ],
  },

  {
    key: "masters",
    type: "group",
    label: "Masters",
    children: [
      {
        key: "accounts",
        type: "item",
        label: "Accounts",
        path: "/accounts",
        icon: "accounts",
      },
      {
        key: "available-subscription-plans",
        type: "item",
        label: "Available Subscription Plans",
        path: "/available-subscription-plans",
        icon: "subscription-plans",
      },
    ],
  },
];
