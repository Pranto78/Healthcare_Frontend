import Link from "next/link";
import type { ReactNode } from "react";
import { exampleTicket } from "@/lib/example-ticket";
import { Brand } from "./brand";
import { QueuePreview } from "./queue-preview";

/** Shared frame of the login, register and change-password pages. */
export function AuthShell({
  title,
  intro,
  children,
  footer,
}: {
  title: string;
  intro: string;
  children: ReactNode;
  footer?: ReactNode;
}) {
  return (
    <div className="grid min-h-dvh lg:grid-cols-2">
      <div className="flex flex-col px-5 py-5 sm:px-8">
        <Link href="/" className="self-start">
          <Brand />
        </Link>
        <main className="mx-auto flex w-full max-w-[25rem] flex-1 flex-col justify-center py-10">
          <h1 className="text-center font-display text-[2.5rem] leading-[1.08] tracking-[-0.02em] text-balance sm:text-5xl">
            {title}
          </h1>
          <p className="mt-4 text-center text-pretty text-muted">{intro}</p>
          <div className="mt-8 rounded-2xl border border-line bg-surface p-5 sm:p-6">
            {children}
          </div>
          {footer && (
            <div className="mt-5 text-center text-sm text-muted">{footer}</div>
          )}
        </main>
      </div>
      <div className="hidden p-4 pl-0 lg:block">
        <QueuePreview start={exampleTicket()} />
      </div>
    </div>
  );
}
