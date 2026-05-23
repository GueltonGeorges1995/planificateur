"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useMemo } from "react";
import { PageShell } from "@/components/layout/page-shell";
import { WeekPlanner } from "@/features/meal-planning/components/week-planner";
import { useMealPlan } from "@/features/meal-planning/hooks/use-meal-plan";
import { useMeals } from "@/features/meal-planning/hooks/use-meals";
import { ShoppingListPanel } from "@/features/shopping-list/components/shopping-list-panel";
import { useShoppingItems } from "@/features/shopping-list/hooks/use-shopping-items";
import { useAuth } from "@/hooks/use-auth";
import { APP_ROUTES } from "@/lib/constants/routes";
import { formatDate, formatWeekRange } from "@/lib/date/week";

export default function PlanPage() {
  const router = useRouter();
  const params = useParams<{ planId: string }>();
  const planId = params.planId;
  const { user, isLoading: isAuthLoading, error: authError } = useAuth();
  const {
    mealPlan,
    isLoading: isMealPlanLoading,
    error: mealPlanError,
  } = useMealPlan(user ? planId : null);
  const isMember = useMemo(
    () => Boolean(user && mealPlan?.memberIds.includes(user.uid)),
    [mealPlan?.memberIds, user],
  );
  const {
    meals,
    isLoading: areMealsLoading,
    error: mealsError,
  } = useMeals(isMember ? planId : null);
  const {
    shoppingItems,
    isLoading: areShoppingItemsLoading,
    error: shoppingItemsError,
  } = useShoppingItems(isMember ? planId : null);

  useEffect(() => {
    if (!isAuthLoading && !user) {
      router.replace(APP_ROUTES.login);
    }
  }, [isAuthLoading, router, user]);

  if (isAuthLoading) {
    return (
      <PageShell
        eyebrow="Planning"
        title="Verification de la session"
        description="Veuillez patienter pendant le chargement de votre session."
      />
    );
  }

  if (!user) {
    return (
      <PageShell
        eyebrow="Planning"
        title="Acces protege"
        description="Redirection vers la page de connexion."
      />
    );
  }

  if (isMealPlanLoading) {
    return (
      <PageShell
        eyebrow="Planning"
        title="Chargement du planning"
        description="Veuillez patienter pendant le chargement des informations du planning."
      />
    );
  }

  if (mealPlanError || authError) {
    return (
      <PageShell
        eyebrow="Planning"
        title="Impossible de charger le planning"
        description="Une erreur est survenue pendant le chargement."
      >
        <p
          role="alert"
          className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
        >
          {mealPlanError ?? authError}
        </p>
      </PageShell>
    );
  }

  if (!mealPlan) {
    return (
      <PageShell
        eyebrow="Planning"
        title="Planning introuvable"
        description="Ce planning n'existe pas ou n'est plus disponible."
      >
        <Link
          href={APP_ROUTES.dashboard}
          className="inline-flex rounded-lg border border-zinc-300 bg-white px-4 py-2 text-sm font-medium text-zinc-800 transition hover:bg-zinc-50"
        >
          Retour au tableau de bord
        </Link>
      </PageShell>
    );
  }

  if (!isMember) {
    return (
      <PageShell
        eyebrow="Planning"
        title="Acces refuse"
        description="Vous n'etes pas membre de ce planning."
      >
        <Link
          href={APP_ROUTES.dashboard}
          className="inline-flex rounded-lg border border-zinc-300 bg-white px-4 py-2 text-sm font-medium text-zinc-800 transition hover:bg-zinc-50"
        >
          Retour au tableau de bord
        </Link>
      </PageShell>
    );
  }

  return (
    <PageShell
      eyebrow="Planning"
      title={mealPlan.name}
      description="Organisez les repas du midi et du soir pour cette semaine."
    >
      <section className="rounded-lg border border-zinc-200 bg-white p-5">
        <div className="grid gap-4 md:grid-cols-3">
          <div>
            <p className="text-xs font-medium uppercase tracking-wide text-zinc-500">
              Semaine
            </p>
            <p className="mt-1 text-sm font-medium text-zinc-950">
              {formatWeekRange(mealPlan.weekStartDate)}
            </p>
          </div>
          <div>
            <p className="text-xs font-medium uppercase tracking-wide text-zinc-500">
              Date de courses
            </p>
            <p className="mt-1 text-sm font-medium text-zinc-950">
              {formatDate(mealPlan.shoppingDate)}
            </p>
          </div>
          <div className="flex items-end md:justify-end">
            <Link
              href={APP_ROUTES.dashboard}
              className="rounded-lg border border-zinc-300 px-4 py-2 text-sm font-medium text-zinc-800 transition hover:bg-zinc-50"
            >
              Retour
            </Link>
          </div>
        </div>
      </section>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(300px,380px)] lg:items-start">
        <div className="min-w-0 space-y-4">
          {mealsError ? (
            <p
              role="alert"
              className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
            >
              {mealsError}
            </p>
          ) : null}

          {areMealsLoading ? (
            <div className="rounded-lg border border-zinc-200 bg-white p-5 text-sm text-zinc-600">
              Chargement des repas...
            </div>
          ) : (
            <WeekPlanner mealPlan={mealPlan} meals={meals} />
          )}
        </div>

        <ShoppingListPanel
          mealPlanId={mealPlan.id}
          userId={user.uid}
          shoppingItems={shoppingItems}
          isLoading={areShoppingItemsLoading}
          error={shoppingItemsError}
        />
      </div>
    </PageShell>
  );
}
