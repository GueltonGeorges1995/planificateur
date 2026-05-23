"use client";

import { useEffect, useState } from "react";
import { subscribeToMeals } from "@/services/firestore/meals";
import type { Meal } from "@/types/planner";

type MealsState = {
  meals: Meal[];
  isLoading: boolean;
  error: string | null;
};

export function useMeals(mealPlanId: string | null | undefined) {
  const [state, setState] = useState<MealsState>({
    meals: [],
    isLoading: Boolean(mealPlanId),
    error: null,
  });

  useEffect(() => {
    if (!mealPlanId) {
      queueMicrotask(() => {
        setState({
          meals: [],
          isLoading: false,
          error: null,
        });
      });
      return;
    }

    queueMicrotask(() => {
      setState((currentState) => ({
        ...currentState,
        isLoading: true,
        error: null,
      }));
    });

    try {
      const unsubscribe = subscribeToMeals(
        mealPlanId,
        (meals) => {
          setState({
            meals,
            isLoading: false,
            error: null,
          });
        },
        (error) => {
          setState((currentState) => ({
            ...currentState,
            isLoading: false,
            error: error.message,
          }));
        },
      );

      return unsubscribe;
    } catch (error) {
      queueMicrotask(() => {
        setState({
          meals: [],
          isLoading: false,
          error:
            error instanceof Error
              ? error.message
              : "Impossible de charger les repas.",
        });
      });
    }
  }, [mealPlanId]);

  return state;
}
