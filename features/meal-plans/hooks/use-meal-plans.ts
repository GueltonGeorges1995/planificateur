"use client";

import { useEffect, useState } from "react";
import { subscribeToUserMealPlans } from "@/services/firestore/meal-plans";
import type { MealPlan, UserId } from "@/types/planner";

type MealPlansState = {
  mealPlans: MealPlan[];
  isLoading: boolean;
  error: string | null;
};

export function useMealPlans(uid: UserId | null | undefined) {
  const [state, setState] = useState<MealPlansState>({
    mealPlans: [],
    isLoading: Boolean(uid),
    error: null,
  });

  useEffect(() => {
    if (!uid) {
      queueMicrotask(() => {
        setState({
          mealPlans: [],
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

    const unsubscribe = subscribeToUserMealPlans(
      uid,
      (mealPlans) => {
        setState({
          mealPlans,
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
  }, [uid]);

  return state;
}
