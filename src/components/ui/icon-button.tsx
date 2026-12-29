"use client";

import type { LucideIcon } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { Button, type ButtonVariant, buttonStyle } from "./button";
import { Modal } from "./modal";
import { Tooltip } from "./tooltip";

interface IconActionProps {
  icon: LucideIcon;
  /** What it will do. Shown in the tooltip. */
  label: string;
  /** Who or what it is for, so a screen reader can tell the rows apart. */
  of?: string;
  variant?: ButtonVariant;
}

const nameOf = (label: string, of?: string) => (of ? `${label}: ${of}` : label);

/** A row action: an icon with a tooltip. */
export function IconButton({ icon: Icon, label, of, variant = "quiet", disabled, onClick, confirm }: IconActionProps & {
  disabled?: boolean;
  onClick: () => void;
  /** Asks first. For actions that are hard to undo after a wrong press. */
  confirm?: { title: string; text: string; button: string };
}) {
  const [asking, setAsking] = useState(false);
  return (
    <>
      <Tooltip label={label}>
        <Button small square variant={variant} disabled={disabled} onClick={confirm ? () => setAsking(true) : onClick} type="button" aria-label={nameOf(label, of)}>
          <Icon aria-hidden="true" />
        </Button>
      </Tooltip>
      {asking && confirm && (
        <Modal title={confirm.title} onClose={() => setAsking(false)}>
          <p className="text-left whitespace-normal text-pretty text-muted">{confirm.text}</p>
          <div className="mt-5 flex justify-end gap-2">
            <Button type="button" variant="quiet" onClick={() => setAsking(false)}>Go back</Button>
            <Button type="button" variant="danger" onClick={() => { setAsking(false); onClick(); }}>{confirm.button}</Button>
          </div>
        </Modal>
      )}
    </>
  );
}

/** The same, for opening another page. */
export function IconLink({ icon: Icon, label, of, variant = "quiet", href }: IconActionProps & { href: string }) {
  return (
    <Tooltip label={label}>
      <Link href={href} aria-label={nameOf(label, of)} className={buttonStyle({ variant, small: true, square: true })}>
        <Icon aria-hidden="true" />
      </Link>
    </Tooltip>
  );
}
