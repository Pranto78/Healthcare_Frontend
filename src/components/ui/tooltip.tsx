"use client";

import { type MouseEvent, type PointerEvent, type ReactNode, useEffect, useRef, useState } from "react";

const HOVER_DELAY = 250;
const HOLD_DELAY = 450;
const GAP = 8;
const EDGE = 8;

type Side = "top" | "right";

/**
 * Shows on hover, keyboard focus, and press-and-hold on a phone. It is drawn in
 * the browser's top layer, so tables, panels and dialogs never cut it off.
 * The child needs its own name for screen readers.
 */
export function Tooltip({ label, children, side = "top" }: { label: string; children: ReactNode; side?: Side }) {
  const anchor = useRef<HTMLSpanElement>(null);
  const tip = useRef<HTMLSpanElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const held = useRef(false);
  const [open, setOpen] = useState(false);

  const show = (delay: number) => {
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setOpen(true), delay);
  };
  const hide = () => {
    clearTimeout(timer.current);
    setOpen(false);
  };
  useEffect(() => () => clearTimeout(timer.current), []);

  useEffect(() => {
    if (!open || !anchor.current || !tip.current) return;
    tip.current.showPopover();
    place(anchor.current, tip.current, side);
    const close = () => setOpen(false);
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") close();
    };
    // The button would move away from its tooltip.
    window.addEventListener("scroll", close, true);
    window.addEventListener("resize", close);
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("scroll", close, true);
      window.removeEventListener("resize", close);
      window.removeEventListener("keydown", onKey);
    };
  }, [open, side, label]);

  return (
    <span
      ref={anchor}
      className="inline-flex"
      onPointerEnter={(event: PointerEvent) => event.pointerType === "mouse" && show(HOVER_DELAY)}
      onPointerLeave={hide}
      onPointerDown={(event: PointerEvent) => {
        hide();
        held.current = false;
        if (event.pointerType === "mouse") return;
        timer.current = setTimeout(() => {
          held.current = true;
          setOpen(true);
        }, HOLD_DELAY);
      }}
      onPointerUp={hide}
      onPointerCancel={hide}
      onClickCapture={(event: MouseEvent) => {
        // Holding to read the tooltip must not also press the button.
        if (!held.current) return;
        held.current = false;
        event.preventDefault();
        event.stopPropagation();
      }}
      onFocus={(event) => event.target.matches(":focus-visible") && show(0)}
      onBlur={hide}
    >
      {children}
      {open && (
        <span ref={tip} popover="manual" aria-hidden="true" className="tooltip">
          {label}
          <span className="tooltip-arrow" />
        </span>
      )}
    </span>
  );
}

/** Beside the button, flipped or moved so it always stays on the screen. */
function place(anchor: HTMLElement, tip: HTMLElement, side: Side) {
  const box = anchor.getBoundingClientRect();
  const { offsetWidth: width, offsetHeight: height } = tip;
  if (side === "right") {
    tip.dataset.side = "right";
    tip.style.left = `${box.right + GAP}px`;
    tip.style.top = `${box.top + (box.height - height) / 2}px`;
    return;
  }
  const middle = box.left + box.width / 2;
  const left = Math.max(EDGE, Math.min(middle - width / 2, document.documentElement.clientWidth - width - EDGE));
  const above = box.top - height - GAP >= EDGE;
  tip.dataset.side = above ? "top" : "bottom";
  tip.style.left = `${left}px`;
  tip.style.top = `${above ? box.top - height - GAP : box.bottom + GAP}px`;
  tip.style.setProperty("--arrow", `${middle - left}px`);
}
