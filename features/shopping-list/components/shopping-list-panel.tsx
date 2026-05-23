"use client";

import { useMemo, useState } from "react";
import {
  ShoppingItemForm,
  type ShoppingItemFormValues,
} from "@/features/shopping-list/components/shopping-item-form";
import { ShoppingItemRow } from "@/features/shopping-list/components/shopping-item-row";
import {
  createShoppingItem,
  deleteShoppingItem,
  updateShoppingItem,
} from "@/services/firestore/shopping-items";
import type { ShoppingItem, UserId } from "@/types/planner";

type ShoppingListPanelProps = {
  mealPlanId: string;
  userId: UserId;
  shoppingItems: ShoppingItem[];
  isLoading: boolean;
  error: string | null;
};

function formatRemainingCount(count: number) {
  return count === 1 ? "1 article restant" : `${count} articles restants`;
}

export function ShoppingListPanel({
  mealPlanId,
  userId,
  shoppingItems,
  isLoading,
  error,
}: ShoppingListPanelProps) {
  const [isCreating, setIsCreating] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);
  const remainingItems = useMemo(
    () => shoppingItems.filter((item) => !item.checked),
    [shoppingItems],
  );
  const checkedItems = useMemo(
    () => shoppingItems.filter((item) => item.checked),
    [shoppingItems],
  );

  async function handleCreateShoppingItem(values: ShoppingItemFormValues) {
    setActionError(null);
    setIsCreating(true);

    try {
      const itemId = await createShoppingItem({
        mealPlanId,
        name: values.name,
        quantity: values.quantity,
        category: values.category,
        note: values.note,
        createdBy: userId,
      });

      if (values.checked) {
        await updateShoppingItem(mealPlanId, itemId, {
          checked: true,
        });
      }
    } catch (createError) {
      const message =
        createError instanceof Error
          ? createError.message
          : "Impossible d'ajouter l'article.";
      setActionError(message);
      throw createError;
    } finally {
      setIsCreating(false);
    }
  }

  async function handleUpdateShoppingItem(
    item: ShoppingItem,
    values: ShoppingItemFormValues,
  ) {
    setActionError(null);
    await updateShoppingItem(mealPlanId, item.id, {
      name: values.name,
      quantity: values.quantity,
      category: values.category,
      note: values.note,
      checked: values.checked,
    });
  }

  async function handleToggleShoppingItem(item: ShoppingItem, checked: boolean) {
    setActionError(null);
    await updateShoppingItem(mealPlanId, item.id, {
      checked,
    });
  }

  async function handleDeleteShoppingItem(item: ShoppingItem) {
    setActionError(null);
    await deleteShoppingItem(mealPlanId, item.id);
  }

  return (
    <aside className="space-y-4 rounded-lg border border-zinc-200 bg-white p-5 xl:sticky xl:top-6">
      <div>
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2 className="font-semibold text-zinc-950">Liste de courses</h2>
            <p className="mt-1 text-sm leading-6 text-zinc-600">
              Ajoutez les articles lies a ce planning.
            </p>
          </div>
          <p className="shrink-0 rounded-full bg-teal-50 px-3 py-1 text-xs font-medium text-teal-800">
            {formatRemainingCount(remainingItems.length)}
          </p>
        </div>
      </div>

      {error ? (
        <p
          role="alert"
          className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700"
        >
          {error}
        </p>
      ) : null}

      {actionError ? (
        <p
          role="alert"
          className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700"
        >
          {actionError}
        </p>
      ) : null}

      <div className="rounded-lg border border-zinc-200 bg-zinc-50 p-3">
        <ShoppingItemForm
          isSubmitting={isCreating}
          submitLabel="Ajouter"
          onSubmit={handleCreateShoppingItem}
        />
      </div>

      {isLoading ? (
        <div className="rounded-lg border border-zinc-200 bg-white p-4 text-sm text-zinc-600">
          Chargement de la liste de courses...
        </div>
      ) : null}

      {!isLoading && shoppingItems.length === 0 ? (
        <div className="rounded-lg border border-dashed border-zinc-300 bg-white p-4">
          <h3 className="font-semibold text-zinc-950">
            Aucun article pour le moment
          </h3>
          <p className="mt-2 text-sm leading-6 text-zinc-600">
            Ajoutez les produits a acheter pour cette semaine.
          </p>
        </div>
      ) : null}

      {remainingItems.length > 0 ? (
        <section className="space-y-3">
          <h3 className="text-xs font-medium uppercase tracking-wide text-zinc-500">
            A acheter
          </h3>
          <ul className="space-y-2">
            {remainingItems.map((item) => (
              <ShoppingItemRow
                key={item.id}
                item={item}
                onDelete={handleDeleteShoppingItem}
                onToggle={handleToggleShoppingItem}
                onUpdate={handleUpdateShoppingItem}
              />
            ))}
          </ul>
        </section>
      ) : null}

      {checkedItems.length > 0 ? (
        <section className="space-y-3">
          <h3 className="text-xs font-medium uppercase tracking-wide text-zinc-500">
            Deja coche
          </h3>
          <ul className="space-y-2">
            {checkedItems.map((item) => (
              <ShoppingItemRow
                key={item.id}
                item={item}
                onDelete={handleDeleteShoppingItem}
                onToggle={handleToggleShoppingItem}
                onUpdate={handleUpdateShoppingItem}
              />
            ))}
          </ul>
        </section>
      ) : null}
    </aside>
  );
}
