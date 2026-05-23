"use client";

import type { FormEvent } from "react";
import { useState } from "react";
import { getTodayInputDate } from "@/lib/date/week";

type CreateMealPlanFormValues = {
  name: string;
  weekStartDate: string;
  shoppingDate: string | null;
};

type CreateMealPlanFormProps = {
  onCreate: (values: CreateMealPlanFormValues) => Promise<void>;
};

export function CreateMealPlanForm({ onCreate }: CreateMealPlanFormProps) {
  const [name, setName] = useState("");
  const [weekStartDate, setWeekStartDate] = useState(getTodayInputDate);
  const [shoppingDate, setShoppingDate] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);

    if (!name.trim()) {
      setError("Le nom du planning est requis.");
      return;
    }

    if (!weekStartDate) {
      setError("La semaine de reference est requise.");
      return;
    }

    setIsSubmitting(true);

    try {
      await onCreate({
        name,
        weekStartDate,
        shoppingDate: shoppingDate || null,
      });
      setName("");
      setShoppingDate("");
      setWeekStartDate(getTodayInputDate());
    } catch (createError) {
      setError(
        createError instanceof Error
          ? createError.message
          : "Impossible de creer le planning.",
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-5 rounded-lg border border-zinc-200 bg-white p-5"
    >
      <div>
        <h2 className="font-semibold text-zinc-950">Nouveau planning</h2>
        <p className="mt-1 text-sm leading-6 text-zinc-600">
          Creez une semaine de repas et associez-y une date de courses.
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

      <div className="space-y-2">
        <label htmlFor="meal-plan-name" className="text-sm font-medium">
          Nom du planning
        </label>
        <input
          id="meal-plan-name"
          type="text"
          required
          value={name}
          onChange={(event) => setName(event.target.value)}
          placeholder="Semaine classique"
          className="w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm outline-none transition focus:border-teal-700 focus:ring-2 focus:ring-teal-100"
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2">
          <label htmlFor="week-start-date" className="text-sm font-medium">
            Semaine de reference
          </label>
          <input
            id="week-start-date"
            type="date"
            required
            value={weekStartDate}
            onChange={(event) => setWeekStartDate(event.target.value)}
            className="w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm outline-none transition focus:border-teal-700 focus:ring-2 focus:ring-teal-100"
          />
        </div>

        <div className="space-y-2">
          <label htmlFor="shopping-date" className="text-sm font-medium">
            Date de courses
          </label>
          <input
            id="shopping-date"
            type="date"
            value={shoppingDate}
            onChange={(event) => setShoppingDate(event.target.value)}
            className="w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm outline-none transition focus:border-teal-700 focus:ring-2 focus:ring-teal-100"
          />
        </div>
      </div>

      <button
        type="submit"
        disabled={isSubmitting}
        className="w-full rounded-lg bg-teal-700 px-4 py-2 text-sm font-medium text-white transition hover:bg-teal-800 disabled:cursor-not-allowed disabled:bg-zinc-400"
      >
        {isSubmitting ? "Creation en cours..." : "Creer le planning"}
      </button>
    </form>
  );
}
