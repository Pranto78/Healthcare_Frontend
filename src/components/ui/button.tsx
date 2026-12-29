import type { ComponentProps } from "react";

const STYLES = {
  primary: "bg-accent text-on-accent hover:bg-accent-hover",
  danger: "border border-line text-danger hover:border-danger",
  quiet: "border border-line text-ink hover:border-line-strong",
};

export function Button({
  variant = "primary",
  small = false,
  busy = false,
  busyLabel,
  className = "",
  children,
  ...props
}: ComponentProps<"button"> & {
  variant?: keyof typeof STYLES;
  small?: boolean;
  /** Locks the button while saving, so a double click sends one request. */
  busy?: boolean;
  busyLabel?: string;
}) {
  return (
    <button
      {...props}
      disabled={busy || props.disabled}
      className={`inline-flex cursor-pointer items-center justify-center gap-2 rounded-lg ${small ? "h-9 px-3 text-sm" : "h-11 px-4 text-[0.9375rem]"} font-medium transition-colors duration-150 disabled:cursor-not-allowed disabled:opacity-60 [&_svg]:size-4 ${STYLES[variant]} ${className}`}
    >
      {busy ? (busyLabel ?? children) : children}
    </button>
  );
}
