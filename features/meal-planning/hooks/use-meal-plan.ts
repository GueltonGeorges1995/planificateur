"use client";

import { useEffect, useState } from "react";
import { subscribeToMealPlan } from "@/services/firestore/meal-plans";
import type { MealPlan } from "@/types/planner";

type MealPlanState = {
  mealPlan: MealPlan | null;
  isLoading: boolean;
  error: string | null;
};

export function useMealPlan(mealPlanId: string | null | undefined) {
  const [state, setState] = useState<MealPlanState>({
    mealPlan: null,
    isLoading: Boolean(mealPlanId),
    error: null,
  });

  useEffect(() => {
    if (!mealPlanId) {
      queueMicrotask(() => {
        setState({
          mealPlan: null,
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
      const unsubscribe = subscribeToMealPlan(
        mealPlanId,
        (mealPlan) => {
          setState({
            mealPlan,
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
          mealPlan: null,
          isLoading: false,
          error:
            error instanceof Error
              ? error.message
              : "Impossible de charger le planning.",
        });
      });
    }
  }, [mealPlanId]);

  return state;
}
