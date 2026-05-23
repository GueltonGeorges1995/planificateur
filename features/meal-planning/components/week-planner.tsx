"use client";

import { useMemo, useState } from "react";
import { DayCard } from "@/features/meal-planning/components/day-card";
import type { MealFormValues } from "@/features/meal-planning/components/meal-form";
import { getWeekDays } from "@/lib/date/week";
import {
  createMeal,
  deleteMeal,
  updateMeal,
} from "@/services/firestore/meals";
import type { Meal, MealPlan, MealSlot } from "@/types/planner";

type WeekPlannerProps = {
  mealPlan: MealPlan;
  meals: Meal[];
};

export function WeekPlanner({ mealPlan, meals }: WeekPlannerProps) {
  const [error, setError] = useState<string | null>(null);
  const weekDays = useMemo(
    () => getWeekDays(mealPlan.weekStartDate),
    [mealPlan.weekStartDate],
  );

  function getMeal(dayOfWeek: Meal["dayOfWeek"], mealSlot: MealSlot) {
    return meals.find(
      (meal) => meal.dayOfWeek === dayOfWeek && meal.mealSlot === mealSlot,
    );
  }

  async function handleCreateMeal(values: MealFormValues) {
    setError(null);

    try {
      await createMeal({
        mealPlanId: mealPlan.id,
        ...values,
      });
    } catch (createError) {
      const message =
        createError instanceof Error
          ? createError.message
          : "Impossible de creer le repas.";
      setError(message);
      throw createError;
    }
  }

  async function handleUpdateMeal(meal: Meal, values: MealFormValues) {
    setError(null);

    try {
      await updateMeal(mealPlan.id, meal.id, values);
    } catch (updateError) {
      const message =
        updateError instanceof Error
          ? updateError.message
          : "Impossible de mettre a jour le repas.";
      setError(message);
      throw updateError;
    }
  }

  async function handleDeleteMeal(meal: Meal) {
    setError(null);

    try {
      await deleteMeal(mealPlan.id, meal.id);
    } catch (deleteError) {
      const message =
        deleteError instanceof Error
          ? deleteError.message
          : "Impossible de supprimer le repas.";
      setError(message);
      throw deleteError;
    }
  }

  return (
    <section className="space-y-4">
      <div>
        <h2 className="font-semibold text-zinc-950">Planning de la semaine</h2>
        <p className="mt-1 text-sm leading-6 text-zinc-600">
          Ajoutez les repas du midi et du soir pour chaque jour.
        </p>
      </div>

      {error ? (
        <p
          role="alert"
          className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
        >
          {error}
        </p>
      ) : null}

      {meals.length === 0 ? (
        <div className="rounded-lg border border-dashed border-zinc-300 bg-white p-5">
          <h3 className="font-semibold text-zinc-950">Aucun repas planifie</h3>
          <p className="mt-2 text-sm leading-6 text-zinc-600">
            Utilisez les boutons Ajouter pour remplir les repas de la semaine.
          </p>
        </div>
      ) : null}

      <div className="grid gap-4 md:grid-cols-2 2xl:grid-cols-7">
        {weekDays.map((day) => (
          <DayCard
            key={day.dayOfWeek}
            day={day}
            lunchMeal={getMeal(day.dayOfWeek, "lunch")}
            dinnerMeal={getMeal(day.dayOfWeek, "dinner")}
            onCreateMeal={handleCreateMeal}
            onUpdateMeal={handleUpdateMeal}
            onDeleteMeal={handleDeleteMeal}
          />
        ))}
      </div>
    </section>
  );
}
