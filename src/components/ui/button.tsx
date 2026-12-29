import type { ComponentProps } from "react";

const STYLES = {
  primary: "bg-accent text-on-accent hover:bg-accent-hover",
  danger: "border border-line text-danger hover:border-danger",
  quiet: "border border-line text-ink hover:border-line-strong",
};

export type ButtonVariant = keyof typeof STYLES;

interface Look {
  variant?: ButtonVariant;
  small?: boolean;
  /** As wide as it is high, for one icon. */
  square?: boolean;
}

/** The look alone, for links that act like buttons. */
export function buttonStyle({ variant = "primary", small = false, square = false }: Look) {
  const size = square ? "size-9" : small ? "h-9 px-3 text-sm" : "h-11 px-4 text-[0.9375rem]";
  return `inline-flex shrink-0 cursor-pointer items-center justify-center gap-2 rounded-lg ${size} font-medium transition-colors duration-150 disabled:cursor-not-allowed disabled:opacity-60 [&_svg]:size-4 ${STYLES[variant]}`;
}

export function Button({
  variant,
  small,
  square,
  busy = false,
  busyLabel,
  className = "",
  children,
  ...props
}: ComponentProps<"button"> & Look & {
  /** Locks the button while saving, so a double click sends one request. */
  busy?: boolean;
  busyLabel?: string;
}) {
  return (
    <button {...props} disabled={busy || props.disabled} className={`${buttonStyle({ variant, small, square })} ${className}`}>
      {busy ? (busyLabel ?? children) : children}
    </button>
  );
}
