import { type ComponentProps, useId } from "react";

export function Select({ label, hideLabel, children, className = "", ...props }: Omit<ComponentProps<"select">, "id"> & { label: string; hideLabel?: boolean }) {
  const id = useId();
  return (
    <div className={`flex flex-col gap-1.5 ${className}`}>
      <label htmlFor={id} className={hideLabel ? "sr-only" : "text-sm text-silver"}>{label}</label>
      <select {...props} id={id} className="h-11 min-w-0 cursor-pointer rounded-lg border border-line-strong bg-surface px-3 text-[0.9375rem] text-ink hover:border-silver disabled:cursor-not-allowed disabled:opacity-60">
        {children}
      </select>
    </div>
  );
}
