"use client";

import Link from "next/link";
import { formatDate, formatWeekRange } from "@/lib/date/week";
import type { MealPlan } from "@/types/planner";

type MealPlanCardProps = {
  mealPlan: MealPlan;
  onDelete: (mealPlan: MealPlan) => Promise<void>;
  isDeleting?: boolean;
};

export function MealPlanCard({
  mealPlan,
  onDelete,
  isDeleting = false,
}: MealPlanCardProps) {
  return (
    <article className="rounded-lg border border-zinc-200 bg-white p-5">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="space-y-2">
          <h2 className="text-lg font-semibold text-zinc-950">
            {mealPlan.name}
          </h2>
          <p className="text-sm text-zinc-600">
            {formatWeekRange(mealPlan.weekStartDate)}
          </p>
          <p className="text-sm text-zinc-600">
            Courses : {formatDate(mealPlan.shoppingDate)}
          </p>
        </div>

        <div className="flex flex-col gap-2 sm:min-w-36">
          <Link
            href={`/plans/${mealPlan.id}`}
            className="rounded-lg bg-teal-700 px-4 py-2 text-center text-sm font-medium text-white transition hover:bg-teal-800"
          >
            Ouvrir
          </Link>
          <button
            type="button"
            onClick={() => onDelete(mealPlan)}
            disabled={isDeleting}
            className="rounded-lg border border-zinc-300 px-4 py-2 text-sm font-medium text-zinc-800 transition hover:bg-zinc-50 disabled:cursor-not-allowed disabled:bg-zinc-100"
          >
            {isDeleting ? "Suppression..." : "Supprimer"}
          </button>
        </div>
      </div>
    </article>
  );
}
