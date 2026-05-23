import "client-only";

import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  serverTimestamp,
  updateDoc,
  type DocumentData,
  type FirestoreError,
  type QueryDocumentSnapshot,
  type Unsubscribe,
} from "firebase/firestore";
import { getFirebaseFirestore } from "@/lib/firebase/firestore";
import { firestorePaths } from "@/services/firestore/collections";
import type { ShoppingItem, UserId } from "@/types/planner";

type SubscribeErrorHandler = (error: Error) => void;

export type CreateShoppingItemInput = {
  mealPlanId: string;
  name: string;
  quantity?: string;
  category?: string;
  note?: string;
  createdBy: UserId;
};

export type UpdateShoppingItemInput = Partial<
  Pick<ShoppingItem, "name" | "quantity" | "category" | "checked" | "note">
>;

function assertNonEmpty(value: string, label: string) {
  if (!value.trim()) {
    throw new Error(`${label} est requis.`);
  }
}

function getErrorMessage(error: unknown) {
  return error instanceof Error ? error.message : "Erreur inconnue.";
}

function wrapFirestoreError(action: string, error: unknown) {
  return new Error(`${action}: ${getErrorMessage(error)}`);
}

function handleSnapshotError(
  action: string,
  error: FirestoreError,
  onError?: SubscribeErrorHandler,
) {
  onError?.(wrapFirestoreError(action, error));
}

function toShoppingItem(
  mealPlanId: string,
  snapshot: QueryDocumentSnapshot<DocumentData>,
): ShoppingItem {
  const data = snapshot.data();

  return {
    id: snapshot.id,
    mealPlanId,
    name: data.name,
    quantity: data.quantity ?? "",
    category: data.category ?? "",
    checked: data.checked ?? false,
    note: data.note ?? "",
    createdBy: data.createdBy,
    createdAt: data.createdAt ?? null,
    updatedAt: data.updatedAt ?? null,
  };
}

export async function createShoppingItem({
  mealPlanId,
  name,
  quantity = "",
  category = "",
  note = "",
  createdBy,
}: CreateShoppingItemInput) {
  assertNonEmpty(mealPlanId, "L'identifiant du planning");
  assertNonEmpty(name, "Le nom de l'article");
  assertNonEmpty(createdBy, "L'utilisateur createur");

  try {
    const documentReference = await addDoc(
      collection(
        getFirebaseFirestore(),
        firestorePaths.mealPlanShoppingItems(mealPlanId),
      ),
      {
        name: name.trim(),
        quantity: quantity.trim(),
        category: category.trim(),
        checked: false,
        note: note.trim(),
        createdBy,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      },
    );

    return documentReference.id;
  } catch (error) {
    throw wrapFirestoreError("Impossible de creer l'article", error);
  }
}

export function subscribeToShoppingItems(
  mealPlanId: string,
  onShoppingItems: (items: ShoppingItem[]) => void,
  onError?: SubscribeErrorHandler,
): Unsubscribe {
  assertNonEmpty(mealPlanId, "L'identifiant du planning");

  return onSnapshot(
    collection(
      getFirebaseFirestore(),
      firestorePaths.mealPlanShoppingItems(mealPlanId),
    ),
    (snapshot) => {
      onShoppingItems(
        snapshot.docs.map((documentSnapshot) =>
          toShoppingItem(mealPlanId, documentSnapshot),
        ),
      );
    },
    (error) =>
      handleSnapshotError(
        "Impossible de charger les articles de courses",
        error,
        onError,
      ),
  );
}

export async function updateShoppingItem(
  mealPlanId: string,
  itemId: string,
  updates: UpdateShoppingItemInput,
) {
  assertNonEmpty(mealPlanId, "L'identifiant du planning");
  assertNonEmpty(itemId, "L'identifiant de l'article");

  const payload: Record<string, unknown> = {
    updatedAt: serverTimestamp(),
  };

  if (updates.name !== undefined) {
    assertNonEmpty(updates.name, "Le nom de l'article");
    payload.name = updates.name.trim();
  }

  if (updates.quantity !== undefined) {
    payload.quantity = updates.quantity.trim();
  }

  if (updates.category !== undefined) {
    payload.category = updates.category.trim();
  }

  if (updates.checked !== undefined) {
    payload.checked = updates.checked;
  }

  if (updates.note !== undefined) {
    payload.note = updates.note.trim();
  }

  if (Object.keys(payload).length === 1) {
    throw new Error("Aucune donnee d'article a mettre a jour.");
  }

  try {
    await updateDoc(
      doc(
        getFirebaseFirestore(),
        firestorePaths.mealPlanShoppingItem(mealPlanId, itemId),
      ),
      payload,
    );
  } catch (error) {
    throw wrapFirestoreError("Impossible de mettre a jour l'article", error);
  }
}

export async function deleteShoppingItem(mealPlanId: string, itemId: string) {
  assertNonEmpty(mealPlanId, "L'identifiant du planning");
  assertNonEmpty(itemId, "L'identifiant de l'article");

  try {
    await deleteDoc(
      doc(
        getFirebaseFirestore(),
        firestorePaths.mealPlanShoppingItem(mealPlanId, itemId),
      ),
    );
  } catch (error) {
    throw wrapFirestoreError("Impossible de supprimer l'article", error);
  }
}
