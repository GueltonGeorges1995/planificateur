"use client";

import type { FormEvent } from "react";
import { useState } from "react";
import type { DayOfWeek, Meal, MealSlot } from "@/types/planner";

export type MealFormValues = {
  dayOfWeek: DayOfWeek;
  mealSlot: MealSlot;
  title: string;
  note: string;
};

type MealFormProps = {
  defaultDayOfWeek: DayOfWeek;
  defaultMealSlot: MealSlot;
  meal?: Meal;
  isSubmitting?: boolean;
  onCancel: () => void;
  onSubmit: (values: MealFormValues) => Promise<void>;
};

const dayOptions: Array<{ value: DayOfWeek; label: string }> = [
  { value: "monday", label: "Lundi" },
  { value: "tuesday", label: "Mardi" },
  { value: "wednesday", label: "Mercredi" },
  { value: "thursday", label: "Jeudi" },
  { value: "friday", label: "Vendredi" },
  { value: "saturday", label: "Samedi" },
  { value: "sunday", label: "Dimanche" },
];

const slotOptions: Array<{ value: MealSlot; label: string }> = [
  { value: "lunch", label: "Midi" },
  { value: "dinner", label: "Soir" },
];

export function MealForm({
  defaultDayOfWeek,
  defaultMealSlot,
  meal,
  isSubmitting = false,
  onCancel,
  onSubmit,
}: MealFormProps) {
  const [dayOfWeek, setDayOfWeek] = useState<DayOfWeek>(
    meal?.dayOfWeek ?? defaultDayOfWeek,
  );
  const [mealSlot, setMealSlot] = useState<MealSlot>(
    meal?.mealSlot ?? defaultMealSlot,
  );
  const [title, setTitle] = useState(meal?.title ?? "");
  const [note, setNote] = useState(meal?.note ?? "");
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);

    if (!title.trim()) {
      setError("Le titre du repas est requis.");
      return;
    }

    try {
      await onSubmit({
        dayOfWeek,
        mealSlot,
        title,
        note,
      });
    } catch (submitError) {
      setError(
        submitError instanceof Error
          ? submitError.message
          : "Impossible d'enregistrer le repas.",
      );
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-3">
      {error ? (
        <p
          role="alert"
          className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700"
        >
          {error}
        </p>
      ) : null}

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-1">
        <div className="space-y-1">
          <label className="text-xs font-medium text-zinc-700" htmlFor="meal-day">
            Jour
          </label>
          <select
            id="meal-day"
            value={dayOfWeek}
            onChange={(event) => setDayOfWeek(event.target.value as DayOfWeek)}
            className="w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm outline-none transition focus:border-teal-700 focus:ring-2 focus:ring-teal-100"
          >
            {dayOptions.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>

        <div className="space-y-1">
          <label className="text-xs font-medium text-zinc-700" htmlFor="meal-slot">
            Creneau
          </label>
          <select
            id="meal-slot"
            value={mealSlot}
            onChange={(event) => setMealSlot(event.target.value as MealSlot)}
            className="w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm outline-none transition focus:border-teal-700 focus:ring-2 focus:ring-teal-100"
          >
            {slotOptions.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="space-y-1">
        <label className="text-xs font-medium text-zinc-700" htmlFor="meal-title">
          Titre
        </label>
        <input
          id="meal-title"
          type="text"
          required
          value={title}
          onChange={(event) => setTitle(event.target.value)}
          className="w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm outline-none transition focus:border-teal-700 focus:ring-2 focus:ring-teal-100"
        />
      </div>

      <div className="space-y-1">
        <label className="text-xs font-medium text-zinc-700" htmlFor="meal-note">
          Note
        </label>
        <textarea
          id="meal-note"
          value={note}
          onChange={(event) => setNote(event.target.value)}
          rows={3}
          className="w-full resize-none rounded-lg border border-zinc-300 px-3 py-2 text-sm outline-none transition focus:border-teal-700 focus:ring-2 focus:ring-teal-100"
        />
      </div>

      <div className="flex flex-col gap-2 sm:flex-row lg:flex-col">
        <button
          type="submit"
          disabled={isSubmitting}
          className="rounded-lg bg-teal-700 px-3 py-2 text-sm font-medium text-white transition hover:bg-teal-800 disabled:cursor-not-allowed disabled:bg-zinc-400"
        >
          {isSubmitting ? "Enregistrement..." : "Enregistrer"}
        </button>
        <button
          type="button"
          onClick={onCancel}
          disabled={isSubmitting}
          className="rounded-lg border border-zinc-300 px-3 py-2 text-sm font-medium text-zinc-800 transition hover:bg-zinc-50 disabled:cursor-not-allowed disabled:bg-zinc-100"
        >
          Annuler
        </button>
      </div>
    </form>
  );
}
