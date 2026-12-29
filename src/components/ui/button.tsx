import type { ComponentProps } from "react";

const STYLES = {
  primary: "bg-accent text-on-accent hover:bg-accent-hover",
  quiet: "border border-line text-ink hover:border-line-strong",
};

export function Button({
  variant = "primary",
  busy = false,
  busyLabel,
  className = "",
  children,
  ...props
}: ComponentProps<"button"> & {
  variant?: keyof typeof STYLES;
  /** Locks the button while saving, so a double click sends one request. */
  busy?: boolean;
  busyLabel?: string;
}) {
  return (
    <button
      {...props}
      disabled={busy || props.disabled}
      className={`h-11 cursor-pointer rounded-lg px-4 text-[0.9375rem] font-medium transition-colors duration-150 disabled:cursor-not-allowed disabled:opacity-60 ${STYLES[variant]} ${className}`}
    >
      {busy ? (busyLabel ?? children) : children}
    </button>
  );
}
