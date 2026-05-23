"use client";

import { useState } from "react";
import { MealForm, type MealFormValues } from "@/features/meal-planning/components/meal-form";
import type { DayOfWeek, Meal, MealSlot } from "@/types/planner";

type MealSlotCardProps = {
  dayOfWeek: DayOfWeek;
  mealSlot: MealSlot;
  label: string;
  meal?: Meal;
  onCreate: (values: MealFormValues) => Promise<void>;
  onUpdate: (meal: Meal, values: MealFormValues) => Promise<void>;
  onDelete: (meal: Meal) => Promise<void>;
};

export function MealSlotCard({
  dayOfWeek,
  mealSlot,
  label,
  meal,
  onCreate,
  onUpdate,
  onDelete,
}: MealSlotCardProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(values: MealFormValues) {
    setIsSubmitting(true);
    setError(null);

    try {
      if (meal) {
        await onUpdate(meal, values);
      } else {
        await onCreate(values);
      }

      setIsEditing(false);
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleDelete() {
    if (!meal) {
      return;
    }

    const shouldDelete = window.confirm(`Supprimer le repas "${meal.title}" ?`);

    if (!shouldDelete) {
      return;
    }

    setIsDeleting(true);
    setError(null);

    try {
      await onDelete(meal);
    } catch (deleteError) {
      setError(
        deleteError instanceof Error
          ? deleteError.message
          : "Impossible de supprimer le repas.",
      );
    } finally {
      setIsDeleting(false);
    }
  }

  return (
    <div className="space-y-3 rounded-lg border border-zinc-200 bg-zinc-50 p-3">
      <div className="flex items-center justify-between gap-2">
        <h4 className="text-sm font-semibold text-zinc-950">{label}</h4>
        {!isEditing ? (
          <button
            type="button"
            onClick={() => setIsEditing(true)}
            className="rounded-lg border border-zinc-300 bg-white px-2 py-1 text-xs font-medium text-zinc-800 transition hover:bg-zinc-100"
          >
            {meal ? "Modifier" : "Ajouter"}
          </button>
        ) : null}
      </div>

      {error ? (
        <p
          role="alert"
          className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700"
        >
          {error}
        </p>
      ) : null}

      {isEditing ? (
        <MealForm
          meal={meal}
          defaultDayOfWeek={dayOfWeek}
          defaultMealSlot={mealSlot}
          isSubmitting={isSubmitting}
          onSubmit={handleSubmit}
          onCancel={() => {
            setError(null);
            setIsEditing(false);
          }}
        />
      ) : meal ? (
        <div className="space-y-3">
          <div>
            <p className="text-sm font-medium text-zinc-950">{meal.title}</p>
            {meal.note ? (
              <p className="mt-1 text-sm leading-6 text-zinc-600">{meal.note}</p>
            ) : null}
          </div>
          <button
            type="button"
            onClick={handleDelete}
            disabled={isDeleting}
            className="rounded-lg border border-zinc-300 bg-white px-3 py-2 text-xs font-medium text-zinc-800 transition hover:bg-zinc-100 disabled:cursor-not-allowed disabled:bg-zinc-100"
          >
            {isDeleting ? "Suppression..." : "Supprimer"}
          </button>
        </div>
      ) : (
        <p className="text-sm leading-6 text-zinc-500">Aucun repas prevu.</p>
      )}
    </div>
  );
}
