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
import type { DayOfWeek, Meal, MealSlot } from "@/types/planner";

type SubscribeErrorHandler = (error: Error) => void;

const dayOfWeeks: DayOfWeek[] = [
  "monday",
  "tuesday",
  "wednesday",
  "thursday",
  "friday",
  "saturday",
  "sunday",
];

const mealSlots: MealSlot[] = ["breakfast", "lunch", "dinner"];

export type CreateMealInput = {
  mealPlanId: string;
  dayOfWeek: DayOfWeek;
  mealSlot: MealSlot;
  title: string;
  note?: string;
};

export type UpdateMealInput = Partial<
  Pick<Meal, "dayOfWeek" | "mealSlot" | "title" | "note">
>;

function assertNonEmpty(value: string, label: string) {
  if (!value.trim()) {
    throw new Error(`${label} est requis.`);
  }
}

function assertValidDayOfWeek(dayOfWeek: DayOfWeek) {
  if (!dayOfWeeks.includes(dayOfWeek)) {
    throw new Error("Le jour du repas est invalide.");
  }
}

function assertValidMealSlot(mealSlot: MealSlot) {
  if (!mealSlots.includes(mealSlot)) {
    throw new Error("Le moment du repas est invalide.");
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

function toMeal(
  mealPlanId: string,
  snapshot: QueryDocumentSnapshot<DocumentData>,
): Meal {
  const data = snapshot.data();

  return {
    id: snapshot.id,
    mealPlanId,
    dayOfWeek: data.dayOfWeek,
    mealSlot: data.mealSlot,
    title: data.title,
    note: data.note ?? "",
    createdAt: data.createdAt ?? null,
    updatedAt: data.updatedAt ?? null,
  };
}

export async function createMeal({
  mealPlanId,
  dayOfWeek,
  mealSlot,
  title,
  note = "",
}: CreateMealInput) {
  assertNonEmpty(mealPlanId, "L'identifiant du planning");
  assertValidDayOfWeek(dayOfWeek);
  assertValidMealSlot(mealSlot);
  assertNonEmpty(title, "Le titre du repas");

  try {
    const documentReference = await addDoc(
      collection(getFirebaseFirestore(), firestorePaths.mealPlanMeals(mealPlanId)),
      {
        dayOfWeek,
        mealSlot,
        title: title.trim(),
        note: note.trim(),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      },
    );

    return documentReference.id;
  } catch (error) {
    throw wrapFirestoreError("Impossible de creer le repas", error);
  }
}

export function subscribeToMeals(
  mealPlanId: string,
  onMeals: (meals: Meal[]) => void,
  onError?: SubscribeErrorHandler,
): Unsubscribe {
  assertNonEmpty(mealPlanId, "L'identifiant du planning");

  return onSnapshot(
    collection(getFirebaseFirestore(), firestorePaths.mealPlanMeals(mealPlanId)),
    (snapshot) => {
      onMeals(snapshot.docs.map((documentSnapshot) => toMeal(mealPlanId, documentSnapshot)));
    },
    (error) => handleSnapshotError("Impossible de charger les repas", error, onError),
  );
}

export async function updateMeal(
  mealPlanId: string,
  mealId: string,
  updates: UpdateMealInput,
) {
  assertNonEmpty(mealPlanId, "L'identifiant du planning");
  assertNonEmpty(mealId, "L'identifiant du repas");

  const payload: Record<string, unknown> = {
    updatedAt: serverTimestamp(),
  };

  if (updates.dayOfWeek !== undefined) {
    assertValidDayOfWeek(updates.dayOfWeek);
    payload.dayOfWeek = updates.dayOfWeek;
  }

  if (updates.mealSlot !== undefined) {
    assertValidMealSlot(updates.mealSlot);
    payload.mealSlot = updates.mealSlot;
  }

  if (updates.title !== undefined) {
    assertNonEmpty(updates.title, "Le titre du repas");
    payload.title = updates.title.trim();
  }

  if (updates.note !== undefined) {
    payload.note = updates.note.trim();
  }

  if (Object.keys(payload).length === 1) {
    throw new Error("Aucune donnee de repas a mettre a jour.");
  }

  try {
    await updateDoc(
      doc(getFirebaseFirestore(), firestorePaths.mealPlanMeal(mealPlanId, mealId)),
      payload,
    );
  } catch (error) {
    throw wrapFirestoreError("Impossible de mettre a jour le repas", error);
  }
}

export async function deleteMeal(mealPlanId: string, mealId: string) {
  assertNonEmpty(mealPlanId, "L'identifiant du planning");
  assertNonEmpty(mealId, "L'identifiant du repas");

  try {
    await deleteDoc(
      doc(getFirebaseFirestore(), firestorePaths.mealPlanMeal(mealPlanId, mealId)),
    );
  } catch (error) {
    throw wrapFirestoreError("Impossible de supprimer le repas", error);
  }
}
