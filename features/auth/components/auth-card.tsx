type AuthCardProps = {
  eyebrow: string;
  title: string;
  description: string;
  children?: React.ReactNode;
};

export function AuthCard({
  eyebrow,
  title,
  description,
  children,
}: AuthCardProps) {
  return (
    <section className="m-auto flex w-full max-w-lg flex-col gap-6 py-8">
      <div className="space-y-3 text-center">
        <p className="text-sm font-medium uppercase tracking-wide text-teal-700">
          {eyebrow}
        </p>
        <h1 className="text-3xl font-semibold text-zinc-950 sm:text-4xl">
          {title}
        </h1>
        <p className="mx-auto max-w-md text-base leading-7 text-zinc-600">
          {description}
        </p>
      </div>

      {children ? (
        <div className="rounded-lg border border-zinc-200 bg-white p-6 shadow-sm shadow-zinc-200/60 sm:p-8">
          {children}
        </div>
      ) : null}
    </section>
  );
}
