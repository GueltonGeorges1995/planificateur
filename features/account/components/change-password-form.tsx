"use client";

import type { FormEvent } from "react";
import { useState } from "react";
import {
  getAuthErrorMessage,
  updateCurrentUserPassword,
} from "@/services/auth/auth-service";

export function ChangePasswordForm() {
  const [newPassword, setNewPassword] = useState("");
  const [passwordConfirmation, setPasswordConfirmation] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setSuccessMessage(null);

    if (newPassword.length < 6) {
      setError("Le nouveau mot de passe doit contenir au moins 6 caracteres.");
      return;
    }

    if (newPassword !== passwordConfirmation) {
      setError("La confirmation doit etre identique au nouveau mot de passe.");
      return;
    }

    setIsSubmitting(true);

    try {
      await updateCurrentUserPassword(newPassword);
      setNewPassword("");
      setPasswordConfirmation("");
      setSuccessMessage("Votre mot de passe a ete mis a jour.");
    } catch (submitError) {
      setError(getAuthErrorMessage(submitError));
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-5 rounded-lg border border-zinc-200 bg-white p-5"
    >
      <div>
        <h2 className="font-semibold text-zinc-950">
          Changer mon mot de passe
        </h2>
        <p className="mt-1 text-sm leading-6 text-zinc-600">
          Choisissez un nouveau mot de passe pour votre compte.
        </p>
      </div>

      {error ? (
        <p
          role="alert"
          className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
        >
          {error}
        </p>
      ) : null}

      {successMessage ? (
        <p
          role="status"
          className="rounded-lg border border-teal-200 bg-teal-50 px-4 py-3 text-sm text-teal-800"
        >
          {successMessage}
        </p>
      ) : null}

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2">
          <label
            htmlFor="new-password"
            className="text-sm font-medium text-zinc-800"
          >
            Nouveau mot de passe
          </label>
          <input
            id="new-password"
            name="new-password"
            type="password"
            autoComplete="new-password"
            minLength={6}
            required
            value={newPassword}
            onChange={(event) => setNewPassword(event.target.value)}
            className="w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm outline-none transition focus:border-teal-700 focus:ring-2 focus:ring-teal-100"
          />
        </div>

        <div className="space-y-2">
          <label
            htmlFor="password-confirmation"
            className="text-sm font-medium text-zinc-800"
          >
            Confirmation du mot de passe
          </label>
          <input
            id="password-confirmation"
            name="password-confirmation"
            type="password"
            autoComplete="new-password"
            minLength={6}
            required
            value={passwordConfirmation}
            onChange={(event) => setPasswordConfirmation(event.target.value)}
            className="w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm outline-none transition focus:border-teal-700 focus:ring-2 focus:ring-teal-100"
          />
        </div>
      </div>

      <button
        type="submit"
        disabled={isSubmitting}
        className="w-full rounded-lg bg-teal-700 px-4 py-2 text-sm font-medium text-white transition hover:bg-teal-800 disabled:cursor-not-allowed disabled:bg-zinc-400 sm:w-auto"
      >
        {isSubmitting ? "Mise a jour..." : "Mettre a jour"}
      </button>
    </form>
  );
}
