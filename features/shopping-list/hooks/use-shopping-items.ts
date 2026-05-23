"use client";

import { useEffect, useMemo, useState } from "react";
import { subscribeToShoppingItems } from "@/services/firestore/shopping-items";
import type { ShoppingItem } from "@/types/planner";

type ShoppingItemsState = {
  shoppingItems: ShoppingItem[];
  isLoading: boolean;
  error: string | null;
};

function sortShoppingItems(items: ShoppingItem[]) {
  return [...items].sort((firstItem, secondItem) => {
    if (firstItem.checked !== secondItem.checked) {
      return firstItem.checked ? 1 : -1;
    }

    return firstItem.name.localeCompare(secondItem.name, "fr", {
      sensitivity: "base",
    });
  });
}

export function useShoppingItems(mealPlanId: string | null | undefined) {
  const [state, setState] = useState<ShoppingItemsState>({
    shoppingItems: [],
    isLoading: Boolean(mealPlanId),
    error: null,
  });

  useEffect(() => {
    if (!mealPlanId) {
      queueMicrotask(() => {
        setState({
          shoppingItems: [],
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
      const unsubscribe = subscribeToShoppingItems(
        mealPlanId,
        (shoppingItems) => {
          setState({
            shoppingItems: sortShoppingItems(shoppingItems),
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
          shoppingItems: [],
          isLoading: false,
          error:
            error instanceof Error
              ? error.message
              : "Impossible de charger la liste de courses.",
        });
      });
    }
  }, [mealPlanId]);

  const remainingCount = useMemo(
    () => state.shoppingItems.filter((item) => !item.checked).length,
    [state.shoppingItems],
  );

  return {
    ...state,
    remainingCount,
  };
}
