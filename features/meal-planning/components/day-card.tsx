"use client";

import { MealSlotCard } from "@/features/meal-planning/components/meal-slot-card";
import type { MealFormValues } from "@/features/meal-planning/components/meal-form";
import type { Meal } from "@/types/planner";
import type { WeekDayInfo } from "@/lib/date/week";

type DayCardProps = {
  day: WeekDayInfo;
  lunchMeal?: Meal;
  dinnerMeal?: Meal;
  onCreateMeal: (values: MealFormValues) => Promise<void>;
  onUpdateMeal: (meal: Meal, values: MealFormValues) => Promise<void>;
  onDeleteMeal: (meal: Meal) => Promise<void>;
};

export function DayCard({
  day,
  lunchMeal,
  dinnerMeal,
  onCreateMeal,
  onUpdateMeal,
  onDeleteMeal,
}: DayCardProps) {
  return (
    <section className="space-y-3 rounded-lg border border-zinc-200 bg-white p-4">
      <div>
        <h3 className="font-semibold text-zinc-950">{day.label}</h3>
        <p className="mt-1 text-sm text-zinc-600">{day.formattedDate}</p>
      </div>

      <MealSlotCard
        dayOfWeek={day.dayOfWeek}
        mealSlot="lunch"
        label="Midi"
        meal={lunchMeal}
        onCreate={onCreateMeal}
        onUpdate={onUpdateMeal}
        onDelete={onDeleteMeal}
      />

      <MealSlotCard
        dayOfWeek={day.dayOfWeek}
        mealSlot="dinner"
        label="Soir"
        meal={dinnerMeal}
        onCreate={onCreateMeal}
        onUpdate={onUpdateMeal}
        onDelete={onDeleteMeal}
      />
    </section>
  );
}
