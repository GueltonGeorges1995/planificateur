"use client";

import type { FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { AuthCard } from "@/features/auth/components/auth-card";
import { useAuth } from "@/hooks/use-auth";
import { APP_ROUTES } from "@/lib/constants/routes";
import {
  getAuthErrorMessage,
  registerWithEmailAndPassword,
} from "@/services/auth/auth-service";

export default function RegisterPage() {
  const router = useRouter();
  const {
    user,
    isLoading: isAuthLoading,
    error: authError,
    clearError,
  } = useAuth();
  const [displayName, setDisplayName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [passwordConfirmation, setPasswordConfirmation] = useState("");
  const [formError, setFormError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (!isAuthLoading && !isSubmitting && user) {
      router.replace(APP_ROUTES.dashboard);
    }
  }, [isAuthLoading, isSubmitting, router, user]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormError(null);
    clearError();

    if (password !== passwordConfirmation) {
      setFormError("Les mots de passe ne correspondent pas.");
      return;
    }

    if (displayName.trim().length < 2) {
      setFormError("Le nom doit contenir au moins 2 caracteres.");
      return;
    }

    setIsSubmitting(true);

    try {
      await registerWithEmailAndPassword({
        displayName,
        email,
        password,
      });
      router.replace(APP_ROUTES.dashboard);
    } catch (error) {
      setFormError(getAuthErrorMessage(error));
    } finally {
      setIsSubmitting(false);
    }
  }

  if (isAuthLoading || user) {
    return (
      <AuthCard
        eyebrow="Inscription"
        title="Verification de la session"
        description="Veuillez patienter pendant la verification de votre session."
      />
    );
  }

  const errorMessage = formError ?? authError;

  return (
    <AuthCard
      eyebrow="Inscription"
      title="Creer un compte"
      description="Creez votre acces avec un email et un mot de passe."
    >
      <form onSubmit={handleSubmit} className="space-y-5">
        {errorMessage ? (
          <p
            role="alert"
            className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
          >
            {errorMessage}
          </p>
        ) : null}

        <div className="space-y-2">
          <label
            htmlFor="displayName"
            className="text-sm font-medium text-zinc-800"
          >
            Nom affiche
          </label>
          <input
            id="displayName"
            name="displayName"
            type="text"
            autoComplete="name"
            required
            minLength={2}
            value={displayName}
            onChange={(event) => setDisplayName(event.target.value)}
            className="w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm outline-none transition focus:border-teal-700 focus:ring-2 focus:ring-teal-100"
          />
        </div>

        <div className="space-y-2">
          <label htmlFor="email" className="text-sm font-medium text-zinc-800">
            Email
          </label>
          <input
            id="email"
            name="email"
            type="email"
            autoComplete="email"
            required
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            className="w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm outline-none transition focus:border-teal-700 focus:ring-2 focus:ring-teal-100"
          />
        </div>

        <div className="space-y-2">
          <label
            htmlFor="password"
            className="text-sm font-medium text-zinc-800"
          >
            Mot de passe
          </label>
          <input
            id="password"
            name="password"
            type="password"
            autoComplete="new-password"
            required
            minLength={6}
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            className="w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm outline-none transition focus:border-teal-700 focus:ring-2 focus:ring-teal-100"
          />
        </div>

        <div className="space-y-2">
          <label
            htmlFor="passwordConfirmation"
            className="text-sm font-medium text-zinc-800"
          >
            Confirmation du mot de passe
          </label>
          <input
            id="passwordConfirmation"
            name="passwordConfirmation"
            type="password"
            autoComplete="new-password"
            required
            minLength={6}
            value={passwordConfirmation}
            onChange={(event) => setPasswordConfirmation(event.target.value)}
            className="w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm outline-none transition focus:border-teal-700 focus:ring-2 focus:ring-teal-100"
          />
        </div>

        <button
          type="submit"
          disabled={isSubmitting}
          className="w-full rounded-lg bg-teal-700 px-4 py-2 text-sm font-medium text-white transition hover:bg-teal-800 disabled:cursor-not-allowed disabled:bg-zinc-400"
        >
          {isSubmitting ? "Creation en cours..." : "Creer le compte"}
        </button>

        <p className="text-sm text-zinc-600">
          Deja un compte ?{" "}
          <Link
            href={APP_ROUTES.login}
            className="font-medium text-teal-700 hover:text-teal-800"
          >
            Se connecter
          </Link>
        </p>
      </form>
    </AuthCard>
  );
}
