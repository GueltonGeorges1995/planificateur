import "client-only";

import {
  getApp,
  getApps,
  initializeApp,
  type FirebaseApp,
  type FirebaseOptions,
} from "firebase/app";

type FirebaseClientConfig = Required<
  Pick<
    FirebaseOptions,
    | "apiKey"
    | "authDomain"
    | "projectId"
    | "storageBucket"
    | "messagingSenderId"
    | "appId"
  >
>;

type FirebaseEnvKey =
  | "NEXT_PUBLIC_FIREBASE_API_KEY"
  | "NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN"
  | "NEXT_PUBLIC_FIREBASE_PROJECT_ID"
  | "NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET"
  | "NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID"
  | "NEXT_PUBLIC_FIREBASE_APP_ID";

const firebaseEnvKeys: FirebaseEnvKey[] = [
  "NEXT_PUBLIC_FIREBASE_API_KEY",
  "NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN",
  "NEXT_PUBLIC_FIREBASE_PROJECT_ID",
  "NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET",
  "NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID",
  "NEXT_PUBLIC_FIREBASE_APP_ID",
];

export const firebaseClientConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY ?? "",
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN ?? "",
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID ?? "",
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET ?? "",
  messagingSenderId:
    process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID ?? "",
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID ?? "",
} satisfies FirebaseClientConfig;

export function getMissingFirebaseEnvKeys(
  config: FirebaseClientConfig = firebaseClientConfig,
) {
  const configByEnvKey: Record<FirebaseEnvKey, string> = {
    NEXT_PUBLIC_FIREBASE_API_KEY: config.apiKey,
    NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN: config.authDomain,
    NEXT_PUBLIC_FIREBASE_PROJECT_ID: config.projectId,
    NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET: config.storageBucket,
    NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID: config.messagingSenderId,
    NEXT_PUBLIC_FIREBASE_APP_ID: config.appId,
  };

  return firebaseEnvKeys.filter((key) => !configByEnvKey[key]);
}

export function isFirebaseClientConfigured(
  config: FirebaseClientConfig = firebaseClientConfig,
) {
  return Object.values(config).every(Boolean);
}

export function getFirebaseApp(): FirebaseApp {
  const missingKeys = getMissingFirebaseEnvKeys(firebaseClientConfig);

  if (missingKeys.length > 0) {
    throw new Error(
      `Configuration Firebase incomplete. Variables manquantes: ${missingKeys.join(
        ", ",
      )}.`,
    );
  }

  return getApps().length > 0 ? getApp() : initializeApp(firebaseClientConfig);
}
