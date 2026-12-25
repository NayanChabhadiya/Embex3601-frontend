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
    children: [],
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
