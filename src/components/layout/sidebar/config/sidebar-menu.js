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
        key: "accounts",
        type: "item",
        label: "Accounts",
        path: "/platform-admin/accounts",
        icon: "building-2",
      },
      {
        key: "features",
        type: "item",
        label: "Features",
        path: "/platform-admin/features",
        icon: "layers",
      },
      {
        key: "trial-configurations",
        type: "item",
        label: "Trial Configurations",
        path: "/platform-admin/trial-configurations",
        icon: "settings",
      },
      {
        key: "trial-allocations",
        type: "item",
        label: "Trial Allocations",
        path: "/platform-admin/trial-allocations",
        icon: "clipboard-list",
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
        key: "accounts",
        type: "item",
        label: "Accounts",
        path: "/accounts",
        icon: "building-2",
      },
    ],
  },
];
