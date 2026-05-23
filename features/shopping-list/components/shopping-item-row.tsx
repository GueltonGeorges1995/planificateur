"use client";

import { useState } from "react";
import {
  ShoppingItemForm,
  type ShoppingItemFormValues,
} from "@/features/shopping-list/components/shopping-item-form";
import type { ShoppingItem } from "@/types/planner";

type ShoppingItemRowProps = {
  item: ShoppingItem;
  onDelete: (item: ShoppingItem) => Promise<void>;
  onToggle: (item: ShoppingItem, checked: boolean) => Promise<void>;
  onUpdate: (
    item: ShoppingItem,
    values: ShoppingItemFormValues,
  ) => Promise<void>;
};

export function ShoppingItemRow({
  item,
  onDelete,
  onToggle,
  onUpdate,
}: ShoppingItemRowProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleToggle(checked: boolean) {
    setError(null);
    setIsSaving(true);

    try {
      await onToggle(item, checked);
    } catch (toggleError) {
      setError(
        toggleError instanceof Error
          ? toggleError.message
          : "Impossible de modifier l'article.",
      );
    } finally {
      setIsSaving(false);
    }
  }

  async function handleUpdate(values: ShoppingItemFormValues) {
    setError(null);
    setIsSaving(true);

    try {
      await onUpdate(item, values);
      setIsEditing(false);
    } catch (updateError) {
      setError(
        updateError instanceof Error
          ? updateError.message
          : "Impossible de mettre a jour l'article.",
      );
      throw updateError;
    } finally {
      setIsSaving(false);
    }
  }

  async function handleDelete() {
    if (!window.confirm(`Supprimer "${item.name}" de la liste ?`)) {
      return;
    }

    setError(null);
    setIsDeleting(true);

    try {
      await onDelete(item);
    } catch (deleteError) {
      setError(
        deleteError instanceof Error
          ? deleteError.message
          : "Impossible de supprimer l'article.",
      );
      setIsDeleting(false);
    }
  }

  if (isEditing) {
    return (
      <li className="rounded-lg border border-zinc-200 bg-zinc-50 p-3">
        <ShoppingItemForm
          item={item}
          isSubmitting={isSaving}
          submitLabel="Enregistrer"
          onCancel={() => setIsEditing(false)}
          onSubmit={handleUpdate}
        />
      </li>
    );
  }

  return (
    <li className="rounded-lg border border-zinc-200 bg-white p-3">
      <div className="flex items-start gap-3">
        <input
          type="checkbox"
          checked={item.checked}
          disabled={isSaving || isDeleting}
          onChange={(event) => handleToggle(event.target.checked)}
          aria-label={`Marquer ${item.name} comme ${
            item.checked ? "restant" : "achete"
          }`}
          className="mt-1 h-4 w-4 rounded border-zinc-300 text-teal-700 focus:ring-teal-600 disabled:cursor-not-allowed"
        />

        <div className="min-w-0 flex-1 space-y-2">
          <div className="min-w-0">
            <p
              className={`break-words text-sm font-semibold ${
                item.checked ? "text-zinc-500 line-through" : "text-zinc-950"
              }`}
            >
              {item.name}
            </p>
            {item.quantity || item.category ? (
              <p className="mt-1 break-words text-xs text-zinc-500">
                {[item.quantity, item.category].filter(Boolean).join(" - ")}
              </p>
            ) : null}
            {item.note ? (
              <p className="mt-2 break-words text-sm leading-6 text-zinc-600">
                {item.note}
              </p>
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

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setIsEditing(true)}
              disabled={isSaving || isDeleting}
              className="rounded-lg border border-zinc-300 px-3 py-1.5 text-xs font-medium text-zinc-800 transition hover:bg-zinc-50 disabled:cursor-not-allowed disabled:bg-zinc-100"
            >
              Modifier
            </button>
            <button
              type="button"
              onClick={handleDelete}
              disabled={isSaving || isDeleting}
              className="rounded-lg border border-red-200 px-3 py-1.5 text-xs font-medium text-red-700 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:bg-zinc-100 disabled:text-zinc-500"
            >
              {isDeleting ? "Suppression..." : "Supprimer"}
            </button>
          </div>
        </div>
      </div>
    </li>
  );
}
