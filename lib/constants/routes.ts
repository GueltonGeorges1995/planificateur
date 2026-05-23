export const APP_ROUTES = {
  home: "/",
  login: "/login",
  register: "/register",
  dashboard: "/dashboard",
  account: "/account",
} as const;

export type AppRoute = (typeof APP_ROUTES)[keyof typeof APP_ROUTES];

export type NavItem = {
  label: string;
  href: AppRoute;
};

export const PUBLIC_NAV_ITEMS: NavItem[] = [];

export const AUTHENTICATED_NAV_ITEMS: NavItem[] = [
  { label: "Tableau de bord", href: APP_ROUTES.home },
  { label: "Mon compte", href: APP_ROUTES.account },
];

export const GUEST_NAV_ITEMS: NavItem[] = [
  { label: "Se connecter", href: APP_ROUTES.login },
];

export const MAIN_NAV_ITEMS: NavItem[] = [
  ...PUBLIC_NAV_ITEMS,
  ...AUTHENTICATED_NAV_ITEMS,
];

export const AUTH_NAV_ITEMS: NavItem[] = GUEST_NAV_ITEMS;
