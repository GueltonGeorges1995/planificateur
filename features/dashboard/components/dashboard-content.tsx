"use client";

import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { PageShell } from "@/components/layout/page-shell";
import { CreateMealPlanForm } from "@/features/meal-plans/components/create-meal-plan-form";
import { MealPlanCard } from "@/features/meal-plans/components/meal-plan-card";
import { useMealPlans } from "@/features/meal-plans/hooks/use-meal-plans";
import { useAuth } from "@/hooks/use-auth";
import { APP_ROUTES } from "@/lib/constants/routes";
import {
  createMealPlan,
  deleteMealPlan,
} from "@/services/firestore/meal-plans";
import type { MealPlan } from "@/types/planner";

export function DashboardContent() {
  const router = useRouter();
  const { user, isLoading: isAuthLoading, error: authError, logout } = useAuth();
  const {
    mealPlans,
    isLoading: areMealPlansLoading,
    error: mealPlansError,
  } = useMealPlans(user?.uid);
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [logoutError, setLogoutError] = useState<string | null>(null);
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const [deletingMealPlanId, setDeletingMealPlanId] = useState<string | null>(
    null,
  );

  useEffect(() => {
    if (!isAuthLoading && !user) {
      router.replace(APP_ROUTES.login);
    }
  }, [isAuthLoading, router, user]);

  const sortedMealPlans = useMemo(
    () =>
      [...mealPlans].sort((firstPlan, secondPlan) =>
        secondPlan.weekStartDate.localeCompare(firstPlan.weekStartDate),
      ),
    [mealPlans],
  );

  async function handleCreateMealPlan({
    name,
    weekStartDate,
    shoppingDate,
  }: {
    name: string;
    weekStartDate: string;
    shoppingDate: string | null;
  }) {
    if (!user) {
      throw new Error("Vous devez etre connecte pour creer un planning.");
    }

    await createMealPlan({
      name,
      weekStartDate,
      shoppingDate,
      ownerId: user.uid,
    });
  }

  async function handleDeleteMealPlan(mealPlan: MealPlan) {
    const shouldDelete = window.confirm(
      `Supprimer le planning "${mealPlan.name}" ? Les repas et articles associes ne seront pas supprimes automatiquement pour l'instant.`,
    );

    if (!shouldDelete) {
      return;
    }

    setDeleteError(null);
    setDeletingMealPlanId(mealPlan.id);

    try {
      await deleteMealPlan(mealPlan.id);
    } catch (error) {
      setDeleteError(
        error instanceof Error
          ? error.message
          : "Impossible de supprimer le planning.",
      );
    } finally {
      setDeletingMealPlanId(null);
    }
  }

  async function handleLogout() {
    setLogoutError(null);
    setIsLoggingOut(true);

    try {
      await logout();
      router.replace(APP_ROUTES.login);
    } catch {
      setLogoutError("La deconnexion a echoue. Reessayez dans un instant.");
    } finally {
      setIsLoggingOut(false);
    }
  }

  if (isAuthLoading) {
    return (
      <PageShell
        eyebrow="Tableau de bord"
        title="Verification de la session"
        description="Veuillez patienter pendant le chargement de votre session."
      />
    );
  }

  if (!user) {
    return (
      <PageShell
        eyebrow="Tableau de bord"
        title="Acces protege"
        description="Redirection vers la page de connexion."
      />
    );
  }

  const displayName = user.displayName ?? "Utilisateur";
  const pageError = logoutError ?? deleteError ?? authError ?? mealPlansError;

  return (
    <PageShell
      eyebrow="Tableau de bord"
      title="Mes plannings de repas"
      description="Creez et ouvrez vos semaines de repas, avec la date de courses associee."
    >
      <section className="rounded-lg border border-zinc-200 bg-white p-5">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="font-semibold text-zinc-950">
              Bonjour, {displayName}
            </h2>
            <p className="mt-1 text-sm text-zinc-600">{user.email}</p>
          </div>
          <button
            type="button"
            onClick={handleLogout}
            disabled={isLoggingOut}
            className="w-full rounded-lg border border-zinc-300 px-4 py-2 text-sm font-medium text-zinc-800 transition hover:bg-zinc-50 disabled:cursor-not-allowed disabled:bg-zinc-100 sm:w-auto"
          >
            {isLoggingOut ? "Deconnexion..." : "Se deconnecter"}
          </button>
        </div>

        {pageError ? (
          <p
            role="alert"
            className="mt-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
          >
            {pageError}
          </p>
        ) : null}
      </section>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(320px,380px)] lg:items-start">
        <section className="space-y-4">
          <div className="flex items-center justify-between gap-4">
            <div>
              <h2 className="font-semibold text-zinc-950">
                Plannings accessibles
              </h2>
              <p className="mt-1 text-sm text-zinc-600">
                Les plannings ou vous etes membre apparaissent ici.
              </p>
            </div>
          </div>

          {areMealPlansLoading ? (
            <div className="rounded-lg border border-zinc-200 bg-white p-5 text-sm text-zinc-600">
              Chargement des plannings...
            </div>
          ) : null}

          {!areMealPlansLoading && sortedMealPlans.length === 0 ? (
            <div className="rounded-lg border border-dashed border-zinc-300 bg-white p-6">
              <h3 className="font-semibold text-zinc-950">
                Aucun planning pour le moment
              </h3>
              <p className="mt-2 text-sm leading-6 text-zinc-600">
                Creez votre premier planning pour organiser les repas et la
                date de courses de la semaine.
              </p>
            </div>
          ) : null}

          {sortedMealPlans.map((mealPlan) => (
            <MealPlanCard
              key={mealPlan.id}
              mealPlan={mealPlan}
              onDelete={handleDeleteMealPlan}
              isDeleting={deletingMealPlanId === mealPlan.id}
            />
          ))}
        </section>

        <CreateMealPlanForm onCreate={handleCreateMealPlan} />
      </div>
    </PageShell>
  );
}
