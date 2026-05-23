import "client-only";

import { getAuth, type Auth } from "firebase/auth";
import { getFirebaseApp } from "@/lib/firebase/client";

let authInstance: Auth | null = null;

export function getFirebaseAuth(): Auth {
  if (!authInstance) {
    authInstance = getAuth(getFirebaseApp());
  }

  return authInstance;
}
