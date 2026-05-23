import "client-only";

import { doc, setDoc } from "firebase/firestore";
import { getFirebaseFirestore } from "@/lib/firebase/firestore";
import { firestorePaths } from "@/services/firestore/collections";
import type { UserProfile } from "@/types/planner";

type CreateUserProfileInput = {
  uid: string;
  email: string;
  displayName: string;
};

export async function createUserProfile({
  uid,
  email,
  displayName,
}: CreateUserProfileInput) {
  const now = new Date().toISOString();
  const profile: UserProfile = {
    uid,
    email,
    displayName,
    createdAt: now,
    updatedAt: now,
  };

  await setDoc(doc(getFirebaseFirestore(), firestorePaths.userProfile(uid)), profile);

  return profile;
}
