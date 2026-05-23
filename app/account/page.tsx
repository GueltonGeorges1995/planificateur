"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { PageShell } from "@/components/layout/page-shell";
import { ChangePasswordForm } from "@/features/account/components/change-password-form";
import { useAuth } from "@/hooks/use-auth";
import { APP_ROUTES } from "@/lib/constants/routes";

export default function AccountPage() {
  const router = useRouter();
  const { user, isLoading, error } = useAuth();

  useEffect(() => {
    if (!isLoading && !user) {
      router.replace(APP_ROUTES.login);
    }
  }, [isLoading, router, user]);

  if (isLoading) {
    return (
      <PageShell
        eyebrow="Mon compte"
        title="Verification de la session"
        description="Veuillez patienter pendant la verification de votre session."
      />
    );
  }

  if (!user) {
    return (
      <PageShell
        eyebrow="Mon compte"
        title="Acces protege"
        description="Redirection vers la page de connexion."
      />
    );
  }

  return (
    <PageShell
      eyebrow="Mon compte"
      title="Mes informations"
      description="Consultez votre session et gerez votre mot de passe."
    >
      <section className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(320px,420px)] lg:items-start">
        <div className="space-y-4 rounded-lg border border-zinc-200 bg-white p-5">
          <div>
            <h2 className="font-semibold text-zinc-950">
              Informations utilisateur
            </h2>
            <p className="mt-1 text-sm leading-6 text-zinc-600">
              Etat actuel de votre session Firebase.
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

          <dl className="grid gap-4 sm:grid-cols-2">
            <div className="rounded-lg border border-zinc-200 bg-zinc-50 p-4">
              <dt className="text-xs font-medium uppercase tracking-wide text-zinc-500">
                Email
              </dt>
              <dd className="mt-1 break-words text-sm font-medium text-zinc-950">
                {user.email ?? "Non renseigne"}
              </dd>
            </div>

            <div className="rounded-lg border border-zinc-200 bg-zinc-50 p-4">
              <dt className="text-xs font-medium uppercase tracking-wide text-zinc-500">
                Nom affiche
              </dt>
              <dd className="mt-1 break-words text-sm font-medium text-zinc-950">
                {user.displayName || "Non renseigne"}
              </dd>
            </div>

            <div className="rounded-lg border border-zinc-200 bg-zinc-50 p-4 sm:col-span-2">
              <dt className="text-xs font-medium uppercase tracking-wide text-zinc-500">
                Etat de connexion
              </dt>
              <dd className="mt-1 text-sm font-medium text-teal-800">
                Connecte
              </dd>
            </div>
          </dl>
        </div>

        <ChangePasswordForm />
      </section>
    </PageShell>
  );
}
