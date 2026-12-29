import type { ReactNode } from "react";

export function Panel({ title, icon, actions, children, className = "" }: {
  title?: string;
  icon?: ReactNode;
  actions?: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section className={`flex min-w-0 flex-col rounded-xl border border-line bg-surface ${className}`}>
      {title && (
        <div className="flex flex-wrap items-center justify-between gap-3 px-4 pt-4 pb-3">
          <h2 className="flex items-center gap-2.5 font-medium">
            {icon && <IconBox>{icon}</IconBox>}
            {title}
          </h2>
          {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
        </div>
      )}
      {children}
    </section>
  );
}

export const IconBox = ({ children }: { children: ReactNode }) => (
  <span className="grid size-8 shrink-0 place-items-center rounded-lg border border-line text-accent [&_svg]:size-4" aria-hidden="true">
    {children}
  </span>
);

/** One place for "loading", "failed" and "nothing here". */
export function ListState({ loading, error, empty, children }: {
  loading: boolean;
  error?: string;
  empty?: string | false;
  children?: ReactNode;
}) {
  if (error) return <p role="alert" className="px-4 py-3 text-sm text-danger">{error}</p>;
  if (loading) return <p role="status" className="px-4 py-8 text-center text-sm text-muted">Loading…</p>;
  if (!empty) return null;
  return (
    <div className="flex flex-col items-center gap-3 px-4 py-10 text-center text-sm text-pretty text-muted">
      <p>{empty}</p>
      {children}
    </div>
  );
}
