"use client";

import type { FormEvent } from "react";
import { useId, useState } from "react";
import type { ShoppingItem } from "@/types/planner";

export type ShoppingItemFormValues = {
  name: string;
  quantity: string;
  category: string;
  note: string;
  checked: boolean;
};

type ShoppingItemFormProps = {
  item?: ShoppingItem;
  isSubmitting?: boolean;
  submitLabel?: string;
  onCancel?: () => void;
  onSubmit: (values: ShoppingItemFormValues) => Promise<void>;
};

export function ShoppingItemForm({
  item,
  isSubmitting = false,
  submitLabel = "Ajouter",
  onCancel,
  onSubmit,
}: ShoppingItemFormProps) {
  const fieldId = useId();
  const [name, setName] = useState(item?.name ?? "");
  const [quantity, setQuantity] = useState(item?.quantity ?? "");
  const [category, setCategory] = useState(item?.category ?? "");
  const [note, setNote] = useState(item?.note ?? "");
  const [checked, setChecked] = useState(item?.checked ?? false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);

    if (!name.trim()) {
      setError("Le nom de l'article est requis.");
      return;
    }

    try {
      await onSubmit({
        name,
        quantity,
        category,
        note,
        checked,
      });

      if (!item) {
        setName("");
        setQuantity("");
        setCategory("");
        setNote("");
        setChecked(false);
      }
    } catch (submitError) {
      setError(
        submitError instanceof Error
          ? submitError.message
          : "Impossible d'enregistrer l'article.",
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

      <div className="space-y-1">
        <label
          className="text-xs font-medium text-zinc-700"
          htmlFor={`${fieldId}-name`}
        >
          Article
        </label>
        <input
          id={`${fieldId}-name`}
          type="text"
          required
          value={name}
          onChange={(event) => setName(event.target.value)}
          className="w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm outline-none transition focus:border-teal-700 focus:ring-2 focus:ring-teal-100"
          placeholder="Ex. tomates"
        />
      </div>

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-1">
        <div className="space-y-1">
          <label
            className="text-xs font-medium text-zinc-700"
            htmlFor={`${fieldId}-quantity`}
          >
            Quantite
          </label>
          <input
            id={`${fieldId}-quantity`}
            type="text"
            value={quantity}
            onChange={(event) => setQuantity(event.target.value)}
            className="w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm outline-none transition focus:border-teal-700 focus:ring-2 focus:ring-teal-100"
            placeholder="Ex. 500 g"
          />
        </div>

        <div className="space-y-1">
          <label
            className="text-xs font-medium text-zinc-700"
            htmlFor={`${fieldId}-category`}
          >
            Categorie
          </label>
          <input
            id={`${fieldId}-category`}
            type="text"
            value={category}
            onChange={(event) => setCategory(event.target.value)}
            className="w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm outline-none transition focus:border-teal-700 focus:ring-2 focus:ring-teal-100"
            placeholder="Ex. legumes"
          />
        </div>
      </div>

      <div className="space-y-1">
        <label
          className="text-xs font-medium text-zinc-700"
          htmlFor={`${fieldId}-note`}
        >
          Note
        </label>
        <textarea
          id={`${fieldId}-note`}
          value={note}
          onChange={(event) => setNote(event.target.value)}
          rows={3}
          className="w-full resize-none rounded-lg border border-zinc-300 px-3 py-2 text-sm outline-none transition focus:border-teal-700 focus:ring-2 focus:ring-teal-100"
          placeholder="Optionnel"
        />
      </div>

      <label className="flex items-center gap-2 text-sm text-zinc-700">
        <input
          type="checkbox"
          checked={checked}
          onChange={(event) => setChecked(event.target.checked)}
          className="h-4 w-4 rounded border-zinc-300 text-teal-700 focus:ring-teal-600"
        />
        Article deja coche
      </label>

      <div className="flex flex-col gap-2 sm:flex-row xl:flex-col">
        <button
          type="submit"
          disabled={isSubmitting}
          className="rounded-lg bg-teal-700 px-3 py-2 text-sm font-medium text-white transition hover:bg-teal-800 disabled:cursor-not-allowed disabled:bg-zinc-400"
        >
          {isSubmitting ? "Enregistrement..." : submitLabel}
        </button>
        {onCancel ? (
          <button
            type="button"
            onClick={onCancel}
            disabled={isSubmitting}
            className="rounded-lg border border-zinc-300 px-3 py-2 text-sm font-medium text-zinc-800 transition hover:bg-zinc-50 disabled:cursor-not-allowed disabled:bg-zinc-100"
          >
            Annuler
          </button>
        ) : null}
      </div>
    </form>
  );
}
