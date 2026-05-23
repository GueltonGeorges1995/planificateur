import "client-only";

import { FirebaseError } from "firebase/app";
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  updatePassword,
  updateProfile,
  type User,
} from "firebase/auth";
import { getFirebaseAuth } from "@/lib/firebase/auth";
import { createUserProfile } from "@/services/firestore/user-profiles";

type EmailPasswordCredentials = {
  email: string;
  password: string;
};

type RegisterCredentials = EmailPasswordCredentials & {
  displayName: string;
};

export async function registerWithEmailAndPassword({
  displayName,
  email,
  password,
}: RegisterCredentials): Promise<User> {
  const auth = getFirebaseAuth();
  const normalizedEmail = email.trim();
  const normalizedDisplayName = displayName.trim();
  const credential = await createUserWithEmailAndPassword(
    auth,
    normalizedEmail,
    password,
  );

  try {
    await updateProfile(credential.user, {
      displayName: normalizedDisplayName,
    });

    await createUserProfile({
      uid: credential.user.uid,
      email: credential.user.email ?? normalizedEmail,
      displayName: normalizedDisplayName,
    });
  } catch (error) {
    await signOut(auth);
    throw error;
  }

  return credential.user;
}

export async function loginWithEmailAndPassword({
  email,
  password,
}: EmailPasswordCredentials): Promise<User> {
  const credential = await signInWithEmailAndPassword(
    getFirebaseAuth(),
    email.trim(),
    password,
  );

  return credential.user;
}

export async function logout() {
  await signOut(getFirebaseAuth());
}

export async function updateCurrentUserPassword(newPassword: string) {
  const auth = getFirebaseAuth();

  if (!auth.currentUser) {
    throw new Error("Aucun utilisateur connecte.");
  }

  await updatePassword(auth.currentUser, newPassword);
}

export function getAuthErrorMessage(error: unknown) {
  if (error instanceof Error && error.message.includes("Configuration Firebase")) {
    return error.message;
  }

  if (error instanceof Error && error.message === "Aucun utilisateur connecte.") {
    return "Vous devez etre connecte pour effectuer cette action.";
  }

  if (!(error instanceof FirebaseError)) {
    return "Une erreur inattendue est survenue. Reessayez dans un instant.";
  }

  const messages: Record<string, string> = {
    "auth/email-already-in-use": "Cette adresse email est deja utilisee.",
    "auth/invalid-email": "Adresse email invalide.",
    "auth/invalid-credential": "Email ou mot de passe incorrect.",
    "auth/missing-password": "Veuillez saisir un mot de passe.",
    "auth/network-request-failed":
      "Connexion impossible. Verifiez votre reseau puis reessayez.",
    "auth/requires-recent-login":
      "Pour des raisons de sécurité, veuillez vous reconnecter avant de changer votre mot de passe.",
    "auth/too-many-requests":
      "Trop de tentatives. Patientez quelques minutes avant de reessayer.",
    "auth/user-not-found": "Aucun compte ne correspond a cette adresse email.",
    "auth/weak-password":
      "Le mot de passe doit contenir au moins 6 caracteres.",
    "auth/wrong-password": "Mot de passe incorrect.",
    "permission-denied":
      "Le profil utilisateur n'a pas pu etre cree avec les regles Firestore actuelles.",
  };

  return (
    messages[error.code] ??
    "L'operation Firebase a echoue. Verifiez la configuration puis reessayez."
  );
}
