import "client-only";

import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  query,
  serverTimestamp,
  updateDoc,
  where,
  type DocumentData,
  type DocumentSnapshot,
  type FirestoreError,
  type QueryDocumentSnapshot,
  type Unsubscribe,
} from "firebase/firestore";
import { getFirebaseFirestore } from "@/lib/firebase/firestore";
import {
  FIRESTORE_COLLECTIONS,
  firestorePaths,
} from "@/services/firestore/collections";
import type { IsoDateString, MealPlan, UserId } from "@/types/planner";

type SubscribeErrorHandler = (error: Error) => void;

export type CreateMealPlanInput = {
  name: string;
  weekStartDate: IsoDateString;
  shoppingDate?: IsoDateString | null;
  ownerId: UserId;
  memberIds?: UserId[];
};

export type UpdateMealPlanInput = Partial<
  Pick<MealPlan, "name" | "weekStartDate" | "shoppingDate" | "memberIds">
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

function toMealPlan(
  snapshot: QueryDocumentSnapshot<DocumentData> | DocumentSnapshot<DocumentData>,
): MealPlan {
  const data = snapshot.data();

  if (!data) {
    throw new Error("Le planning demande est introuvable.");
  }

  return {
    id: snapshot.id,
    name: data.name,
    weekStartDate: data.weekStartDate,
    shoppingDate: data.shoppingDate ?? null,
    ownerId: data.ownerId,
    memberIds: data.memberIds ?? [],
    createdAt: data.createdAt ?? null,
    updatedAt: data.updatedAt ?? null,
  };
}

function normalizeMemberIds(ownerId: UserId, memberIds: UserId[] = []) {
  return Array.from(
    new Set([ownerId, ...memberIds].map((id) => id.trim()).filter(Boolean)),
  );
}

export async function createMealPlan({
  name,
  weekStartDate,
  shoppingDate = null,
  ownerId,
  memberIds = [],
}: CreateMealPlanInput) {
  assertNonEmpty(name, "Le nom du planning");
  assertNonEmpty(weekStartDate, "La date de debut de semaine");
  assertNonEmpty(ownerId, "L'utilisateur createur");

  try {
    const documentReference = await addDoc(
      collection(getFirebaseFirestore(), FIRESTORE_COLLECTIONS.mealPlans),
      {
        name: name.trim(),
        weekStartDate,
        shoppingDate,
        ownerId,
        memberIds: normalizeMemberIds(ownerId, memberIds),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      },
    );

    return documentReference.id;
  } catch (error) {
    throw wrapFirestoreError("Impossible de creer le planning", error);
  }
}

export function subscribeToUserMealPlans(
  uid: UserId,
  onMealPlans: (mealPlans: MealPlan[]) => void,
  onError?: SubscribeErrorHandler,
): Unsubscribe {
  assertNonEmpty(uid, "L'utilisateur connecte");

  const userMealPlansQuery = query(
    collection(getFirebaseFirestore(), FIRESTORE_COLLECTIONS.mealPlans),
    where("memberIds", "array-contains", uid),
  );

  return onSnapshot(
    userMealPlansQuery,
    (snapshot) => {
      onMealPlans(snapshot.docs.map((documentSnapshot) => toMealPlan(documentSnapshot)));
    },
    (error) =>
      handleSnapshotError("Impossible de charger les plannings", error, onError),
  );
}

export function subscribeToMealPlan(
  mealPlanId: string,
  onMealPlan: (mealPlan: MealPlan | null) => void,
  onError?: SubscribeErrorHandler,
): Unsubscribe {
  assertNonEmpty(mealPlanId, "L'identifiant du planning");

  return onSnapshot(
    doc(getFirebaseFirestore(), firestorePaths.mealPlan(mealPlanId)),
    (snapshot) => {
      onMealPlan(snapshot.exists() ? toMealPlan(snapshot) : null);
    },
    (error) =>
      handleSnapshotError("Impossible de charger le planning", error, onError),
  );
}

export async function updateMealPlan(
  mealPlanId: string,
  updates: UpdateMealPlanInput,
) {
  assertNonEmpty(mealPlanId, "L'identifiant du planning");

  const payload: Record<string, unknown> = {
    updatedAt: serverTimestamp(),
  };

  if (updates.name !== undefined) {
    assertNonEmpty(updates.name, "Le nom du planning");
    payload.name = updates.name.trim();
  }

  if (updates.weekStartDate !== undefined) {
    assertNonEmpty(updates.weekStartDate, "La date de debut de semaine");
    payload.weekStartDate = updates.weekStartDate;
  }

  if (updates.shoppingDate !== undefined) {
    payload.shoppingDate = updates.shoppingDate;
  }

  if (updates.memberIds !== undefined) {
    payload.memberIds = Array.from(
      new Set(updates.memberIds.map((id) => id.trim()).filter(Boolean)),
    );
  }

  if (Object.keys(payload).length === 1) {
    throw new Error("Aucune donnee de planning a mettre a jour.");
  }

  try {
    await updateDoc(
      doc(getFirebaseFirestore(), firestorePaths.mealPlan(mealPlanId)),
      payload,
    );
  } catch (error) {
    throw wrapFirestoreError("Impossible de mettre a jour le planning", error);
  }
}

export async function deleteMealPlan(mealPlanId: string) {
  assertNonEmpty(mealPlanId, "L'identifiant du planning");

  try {
    await deleteDoc(
      doc(getFirebaseFirestore(), firestorePaths.mealPlan(mealPlanId)),
    );
  } catch (error) {
    throw wrapFirestoreError("Impossible de supprimer le planning", error);
  }
}
