type PageShellProps = {
  eyebrow?: string;
  title: string;
  description: string;
  children?: React.ReactNode;
};

export function PageShell({
  eyebrow,
  title,
  description,
  children,
}: PageShellProps) {
  return (
    <section className="w-full space-y-8">
      <div className="max-w-3xl space-y-3">
        {eyebrow ? (
          <p className="text-sm font-medium uppercase tracking-wide text-teal-700">
            {eyebrow}
          </p>
        ) : null}
        <h1 className="text-3xl font-semibold text-zinc-950 sm:text-4xl">
          {title}
        </h1>
        <p className="text-base leading-7 text-zinc-600 sm:text-lg">
          {description}
        </p>
      </div>
      {children}
    </section>
  );
}
