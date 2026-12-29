"use client";

import { type ComponentProps, useId, useState } from "react";

type FieldProps = Omit<ComponentProps<"input">, "id"> & {
  label: string;
  hint?: string;
};

export function Field({ label, hint, type, ...props }: FieldProps) {
  const id = useId();
  const [visible, setVisible] = useState(false);
  const isPassword = type === "password";

  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="text-sm text-silver">
        {label}
      </label>
      <div className="relative">
        <input
          {...props}
          id={id}
          type={isPassword && visible ? "text" : type}
          aria-describedby={hint ? `${id}-hint` : undefined}
          className={`h-11 w-full rounded-lg border border-line-strong bg-surface px-3 text-base text-ink transition-colors duration-150 placeholder:text-muted hover:border-silver ${isPassword ? "pr-16" : ""}`}
        />
        {isPassword && (
          <button
            type="button"
            onClick={() => setVisible(!visible)}
            aria-label={visible ? "Hide password" : "Show password"}
            className="absolute inset-y-0 right-0 cursor-pointer rounded-lg px-3 text-sm text-muted hover:text-ink"
          >
            {visible ? "Hide" : "Show"}
          </button>
        )}
      </div>
      {hint && (
        <p id={`${id}-hint`} className="text-sm text-muted">
          {hint}
        </p>
      )}
    </div>
  );
}

export function FormError({ message }: { message: string }) {
  if (!message) return null;
  return (
    <p
      role="alert"
      className="rounded-lg bg-danger-surface px-3 py-2.5 text-sm text-danger"
    >
      {message}
    </p>
  );
}
