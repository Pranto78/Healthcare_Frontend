"use client";

import { X } from "lucide-react";
import { type ReactNode, useEffect, useId, useRef } from "react";

/** A native dialog: it keeps the focus inside and closes with Escape. */
export function Modal({ title, onClose, children, wide = false }: { title: string; onClose: () => void; children: ReactNode; wide?: boolean }) {
  const ref = useRef<HTMLDialogElement>(null);
  const id = useId();
  useEffect(() => {
    const dialog = ref.current;
    dialog?.showModal();
    return () => dialog?.close();
  }, []);

  return (
    <dialog
      ref={ref}
      aria-labelledby={id}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      className={`scroll-panel m-auto max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] overflow-y-auto rounded-2xl border border-line bg-surface p-5 text-ink ${wide ? "max-w-2xl" : "max-w-md"}`}
    >
      <div className="mb-4 flex items-start justify-between gap-4">
        <h2 id={id} className="text-lg font-medium text-balance">{title}</h2>
        <button type="button" onClick={onClose} aria-label="Close" className="-m-1.5 grid size-9 shrink-0 cursor-pointer place-items-center rounded-lg text-muted hover:text-ink">
          <X className="size-5" />
        </button>
      </div>
      {children}
    </dialog>
  );
}
