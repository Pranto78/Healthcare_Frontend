"use client";

import { Bell, CalendarClock, CalendarDays, ChevronsLeft, ChevronsRight, CircleUser, House, LayoutDashboard, ListOrdered, LogOut, type LucideIcon, Menu, Palette, ScrollText, Search, UserCog, Users } from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { type FormEvent, type ReactNode, useEffect, useState, useSyncExternalStore } from "react";
import { FormError } from "@/components/ui/field";
import { Tooltip } from "@/components/ui/tooltip";
import { api, type CurrentUser, homeOf, ROLE_NAMES, type Role } from "@/lib/api";
import { formatDateTime } from "@/lib/format";
import type { TextKey } from "@/lib/texts";
import type { Notice } from "@/lib/types";
import { useAction, useLoad } from "@/lib/use-load";
import { Brand } from "./brand";
import { useSite } from "./site-provider";
import { UserContext } from "./user-context";

interface MenuItem {
  href: string;
  text: TextKey | { label: string };
  icon: LucideIcon;
  roles: Role[];
}

const DESK: Role[] = ["ADMIN", "RECEPTIONIST"];
const MENU: { title: string; items: MenuItem[] }[] = [
  {
    title: "Main menu",
    items: [
      { href: "/dashboard", text: "menu.dashboard", icon: LayoutDashboard, roles: [...DESK, "DOCTOR", "LAB_TECHNICIAN", "LAB_REVIEWER"] },
      { href: "/dashboard/queue", text: "menu.queue", icon: ListOrdered, roles: [...DESK, "DOCTOR"] },
      { href: "/dashboard/appointments", text: "menu.appointments", icon: CalendarDays, roles: [...DESK, "DOCTOR"] },
      { href: "/dashboard/patients", text: "menu.patients", icon: Users, roles: DESK },
      { href: "/dashboard/schedule", text: "menu.schedule", icon: CalendarClock, roles: ["ADMIN", "DOCTOR"] },
      { href: "/portal", text: { label: "My visits" }, icon: House, roles: ["PATIENT"] },
      { href: "/portal/book", text: { label: "Book a visit" }, icon: CalendarDays, roles: ["PATIENT"] },
    ],
  },
  {
    title: "Management",
    items: [
      { href: "/dashboard/users", text: "menu.users", icon: UserCog, roles: ["ADMIN"] },
      { href: "/dashboard/activity", text: "menu.activity", icon: ScrollText, roles: ["ADMIN"] },
      { href: "/dashboard/branding", text: "menu.branding", icon: Palette, roles: ["ADMIN"] },
    ],
  },
];

// The choice is kept in the browser and read without a flash after loading.
const NARROW = "menu-narrow";
const watchNarrow = (notify: () => void) => {
  window.addEventListener("storage", notify);
  return () => window.removeEventListener("storage", notify);
};
const setNarrow = (narrow: boolean) => {
  localStorage.setItem(NARROW, narrow ? "1" : "");
  window.dispatchEvent(new Event("storage"));
};

/**
 * Frame of every page after login. It sends people to their own area for
 * convenience; the backend decides who may read or change anything.
 */
export function AppShell({ area, children }: { area: "/dashboard" | "/portal"; children: ReactNode }) {
  const router = useRouter();
  const path = usePathname();
  const { t } = useSite();
  const { data: user, error } = useLoad<CurrentUser>("/auth/me");
  const narrow = useSyncExternalStore(watchNarrow, () => localStorage.getItem(NARROW) === "1", () => false);
  const [drawer, setDrawer] = useState(false);
  const logout = useAction();

  const home = user && homeOf(user);
  useEffect(() => {
    if (home && home !== area) router.replace(home);
  }, [home, area, router]);

  if (!user || home !== area) {
    return (
      <div className="grid flex-1 place-items-center p-6">
        {error ? <FormError message={error} /> : <p role="status" className="text-muted">Loading your page…</p>}
      </div>
    );
  }

  const groups = MENU.map((group) => ({ ...group, items: group.items.filter(({ roles }) => roles.includes(user.role)) })).filter(({ items }) => items.length);
  const label = ({ text }: MenuItem) => (typeof text === "string" ? t(text) : text.label);
  const active = groups.flatMap(({ items }) => items).find(({ href }) => href === path);

  const menu = (small: boolean) => (
    <>
      <div className={`flex items-center gap-2 border-b border-line px-4 ${small ? "h-16 justify-center" : "h-16 justify-between"}`}>
        <Link href={area} className="min-w-0" onClick={() => setDrawer(false)}><Brand small={small} /></Link>
      </div>
      <nav aria-label="Main" className={`flex flex-1 flex-col gap-5 py-4 ${small ? "px-3" : "scroll-panel overflow-y-auto px-3"}`}>
        {!small && DESK.includes(user.role) && <PatientSearch onDone={() => setDrawer(false)} />}
        {groups.map((group) => (
          <div key={group.title} className="flex flex-col gap-0.5">
            {!small && <p className="px-3 pb-1.5 text-xs text-muted">{group.title}</p>}
            {group.items.map((item) => {
              const current = item.href === path;
              const link = (
                <Link
                  href={item.href}
                  onClick={() => setDrawer(false)}
                  aria-current={current ? "page" : undefined}
                  aria-label={small ? label(item) : undefined}
                  className={`relative flex h-10 w-full items-center gap-3 rounded-lg px-3 text-[0.9375rem] transition-colors duration-150 ${current ? "bg-accent-soft font-medium text-accent before:absolute before:inset-y-2 before:-left-3 before:w-1 before:rounded-r before:bg-accent" : "text-silver hover:bg-canvas hover:text-ink"}`}
                >
                  <item.icon className="size-[1.125rem] shrink-0" aria-hidden="true" />
                  {!small && <span className="truncate">{label(item)}</span>}
                </Link>
              );
              return small ? <Tooltip key={item.href} label={label(item)} side="right">{link}</Tooltip> : <div key={item.href}>{link}</div>;
            })}
          </div>
        ))}
      </nav>
    </>
  );

  const toggle = (
    <button
      type="button"
      onClick={() => setNarrow(!narrow)}
      aria-label={narrow ? "Show the full menu" : "Make the menu narrow"}
      className={`flex h-10 w-full cursor-pointer items-center gap-3 rounded-lg px-3 text-sm text-muted hover:bg-canvas hover:text-ink ${narrow ? "justify-center" : ""}`}
    >
      {narrow ? <ChevronsRight className="size-[1.125rem]" /> : <><ChevronsLeft className="size-[1.125rem]" /> Narrow menu</>}
    </button>
  );

  return (
    <UserContext value={user}>
      <div className="flex min-h-dvh flex-1">
        <aside className={`sticky top-0 z-30 hidden h-dvh shrink-0 flex-col border-r border-line bg-surface lg:flex ${narrow ? "w-[4.25rem]" : "w-60"}`}>
          {menu(narrow)}
          <div className="m-3">
            {narrow ? <Tooltip label="Show the full menu" side="right">{toggle}</Tooltip> : toggle}
          </div>
        </aside>

        {drawer && (
          <div className="fixed inset-0 z-40 lg:hidden">
            <button type="button" aria-label="Close the menu" onClick={() => setDrawer(false)} className="absolute inset-0 bg-black/45" />
            <aside className="relative flex h-full w-72 max-w-[85vw] flex-col bg-surface">{menu(false)}</aside>
          </div>
        )}

        <div className="flex min-w-0 flex-1 flex-col">
          <header className="sticky top-0 z-20 flex h-16 items-center justify-between gap-3 border-b border-line bg-surface px-4 sm:px-6">
            <div className="flex min-w-0 items-center gap-2">
              <button type="button" onClick={() => setDrawer(true)} aria-label="Open the menu" className="-ml-2 grid size-10 cursor-pointer place-items-center rounded-lg text-silver lg:hidden">
                <Menu className="size-5" />
              </button>
              <h1 className="truncate text-lg font-medium">{active ? label(active) : ""}</h1>
            </div>
            <div className="flex items-center gap-2">
              {user.role === "PATIENT" && <Notices />}
              <details className="group relative">
                <summary className="flex h-10 cursor-pointer list-none items-center gap-2 rounded-lg border border-line px-2 text-sm hover:border-line-strong">
                  <CircleUser className="size-5 text-accent" aria-hidden="true" />
                  <span className="hidden max-w-40 truncate sm:inline">{user.fullName}</span>
                  <span className="sr-only sm:hidden">Account</span>
                </summary>
                <div className="absolute right-0 z-30 mt-2 w-64 rounded-xl border border-line bg-surface p-2 text-sm shadow-lg shadow-black/10">
                  <div className="px-3 pt-1.5 pb-2.5">
                    <p className="font-medium">{user.fullName}</p>
                    <p className="truncate text-muted">{ROLE_NAMES[user.role]} · {user.email}</p>
                  </div>
                  <Link href="/change-password" className="block rounded-lg px-3 py-2 hover:bg-canvas">Change password</Link>
                  <button
                    type="button"
                    disabled={logout.busy}
                    onClick={() => logout.run(async () => {
                      await api("/auth/logout", { method: "POST" });
                      router.replace("/login");
                    })}
                    className="flex w-full cursor-pointer items-center gap-2 rounded-lg px-3 py-2 text-left hover:bg-canvas"
                  >
                    <LogOut className="size-4" aria-hidden="true" /> Log out
                  </button>
                  {/* Never pretend: after an error the session is still open. */}
                  <FormError message={logout.error} />
                </div>
              </details>
            </div>
          </header>
          <main className="flex min-w-0 flex-1 flex-col gap-4 p-4 sm:p-6">{children}</main>
        </div>
      </div>
    </UserContext>
  );
}

function PatientSearch({ onDone }: { onDone: () => void }) {
  const router = useRouter();
  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const search = String(new FormData(event.currentTarget).get("search") ?? "").trim();
    router.push(`/dashboard/patients?search=${encodeURIComponent(search)}`);
    onDone();
  }
  return (
    <form role="search" onSubmit={onSubmit} className="relative">
      <Search className="absolute top-3 left-3 size-4 text-muted" aria-hidden="true" />
      <input name="search" type="search" aria-label="Find a patient" placeholder="Find a patient" className="h-10 w-full rounded-lg border border-line bg-surface pr-3 pl-9 text-[0.9375rem] placeholder:text-muted hover:border-line-strong" />
    </form>
  );
}

function Notices() {
  const { data, setData } = useLoad<{ items: Notice[]; unread: number }>("/notifications", 15_000);
  const unread = data?.unread ?? 0;
  return (
    <details
      className="relative"
      onToggle={(event) => {
        if (!event.currentTarget.open || !data || !unread) return;
        void api("/notifications/read", { method: "POST" }).then(() => setData({ ...data, unread: 0 }), () => {});
      }}
    >
      <summary aria-label={`Messages, ${unread} new`} className="relative grid size-10 cursor-pointer list-none place-items-center rounded-lg border border-line hover:border-line-strong">
        <Bell className="size-[1.125rem]" />
        {unread > 0 && <span className="absolute -top-1.5 -right-1.5 grid h-5 min-w-5 place-items-center rounded-full bg-accent px-1 text-xs text-on-accent">{unread}</span>}
      </summary>
      <div className="scroll-panel absolute right-0 z-30 mt-2 max-h-96 w-80 max-w-[calc(100vw-2rem)] overflow-y-auto rounded-xl border border-line bg-surface p-2 text-sm shadow-lg shadow-black/10">
        {!data?.items.length && <p className="px-3 py-4 text-center text-muted">No messages yet.</p>}
        {data?.items.map((notice) => (
          <Link key={notice.id} href={notice.link ?? "/portal"} className="block rounded-lg px-3 py-2.5 hover:bg-canvas">
            <span className="flex justify-between gap-3">
              <span className="font-medium">{notice.title}</span>
              <span className="shrink-0 text-xs text-muted">{formatDateTime(notice.createdAt)}</span>
            </span>
            <span className="mt-0.5 block text-muted">{notice.body}</span>
          </Link>
        ))}
      </div>
    </details>
  );
}
