"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useAuth } from "@/hooks/use-auth";
import {
  APP_ROUTES,
  AUTHENTICATED_NAV_ITEMS,
  GUEST_NAV_ITEMS,
  PUBLIC_NAV_ITEMS,
} from "@/lib/constants/routes";
import { getAuthErrorMessage } from "@/services/auth/auth-service";

export function AppHeader() {
  const router = useRouter();
  const { user, isLoading, logout } = useAuth();
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [logoutError, setLogoutError] = useState<string | null>(null);
  const navItems = user
    ? [...PUBLIC_NAV_ITEMS, ...AUTHENTICATED_NAV_ITEMS]
    : PUBLIC_NAV_ITEMS;

  async function handleLogout() {
    setLogoutError(null);
    setIsLoggingOut(true);

    try {
      await logout();
      router.replace(APP_ROUTES.login);
    } catch (error) {
      setLogoutError(getAuthErrorMessage(error));
    } finally {
      setIsLoggingOut(false);
    }
  }

  return (
    <header className="border-b border-zinc-200 bg-white/90">
      <div className="mx-auto flex w-full max-w-5xl flex-col gap-4 px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
        <Link
          href={APP_ROUTES.home}
          className="flex w-fit items-center gap-3 font-semibold"
        >
          <span className="flex size-9 items-center justify-center rounded-lg bg-teal-700 text-sm text-white">
            M
          </span>
          <span>Meal & Shopping Planner</span>
        </Link>

        <nav
          aria-label="Navigation principale"
          className="flex flex-wrap items-center gap-2 text-sm"
        >
          {navItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="rounded-lg px-3 py-2 text-zinc-700 transition hover:bg-zinc-100 hover:text-zinc-950"
            >
              {item.label}
            </Link>
          ))}
          {!isLoading && user ? (
            <button
              type="button"
              onClick={handleLogout}
              disabled={isLoggingOut}
              className="rounded-lg border border-zinc-300 px-3 py-2 text-zinc-700 transition hover:bg-zinc-100 hover:text-zinc-950 disabled:cursor-not-allowed disabled:bg-zinc-100 disabled:text-zinc-500"
            >
              {isLoggingOut ? "Déconnexion..." : "Déconnexion"}
            </button>
          ) : null}
          {!isLoading && !user
            ? GUEST_NAV_ITEMS.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className="rounded-lg bg-teal-700 px-3 py-2 font-medium text-white transition hover:bg-teal-800"
                >
                  {item.label}
                </Link>
              ))
            : null}
        </nav>
      </div>
      {logoutError ? (
        <div className="mx-auto w-full max-w-5xl px-4 pb-4 sm:px-6 lg:px-8">
          <p
            role="alert"
            className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700"
          >
            {logoutError}
          </p>
        </div>
      ) : null}
    </header>
  );
}
