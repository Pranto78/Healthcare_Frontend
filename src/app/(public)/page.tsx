import { CalendarCheck, FolderHeart, ListOrdered } from "lucide-react";
import Link from "next/link";
import { Brand } from "@/components/layout/brand";
import { QueuePreview } from "@/components/layout/queue-preview";
import { exampleTicket } from "@/lib/example-ticket";
import { getSite } from "@/lib/site";
import { type TextKey, TEXTS } from "@/lib/texts";

const POINTS = [
  { icon: CalendarCheck, title: "landing.oneTitle", text: "landing.oneText" },
  { icon: ListOrdered, title: "landing.twoTitle", text: "landing.twoText" },
  { icon: FolderHeart, title: "landing.threeTitle", text: "landing.threeText" },
] as const;

export default async function Home() {
  const { name, tagline, texts } = await getSite();
  const t = (key: TextKey) => texts[key] ?? TEXTS[key];
  return (
    <>
      <header className="mx-auto flex w-full max-w-6xl items-center justify-between gap-4 px-5 py-4 sm:px-8">
        <Brand />
        <Link href="/login" className="inline-flex h-10 shrink-0 items-center rounded-lg border border-line-strong px-4 text-[0.9375rem] font-medium hover:border-accent">{t("login.button")}</Link>
      </header>
      <main className="mx-auto w-full max-w-6xl flex-1 px-5 sm:px-8">
        <section className="grid items-center gap-10 py-10 lg:grid-cols-2 lg:py-16">
          <div>
            <h1 className="font-display text-5xl leading-[1.05] tracking-[-0.025em] text-balance sm:text-6xl">{t("landing.title")}</h1>
            <p className="mt-5 max-w-[34rem] text-lg text-pretty text-muted">{t("landing.intro")}</p>
            <div className="mt-8 flex flex-wrap items-center gap-x-5 gap-y-3">
              <Link href="/register" className="inline-flex h-12 items-center rounded-lg bg-accent px-6 font-medium text-on-accent transition-colors duration-150 hover:bg-accent-hover">{t("landing.button")}</Link>
              <span className="text-sm text-muted">Already registered? <Link href="/login" className="text-accent hover:underline">{t("login.button")}</Link></span>
            </div>
          </div>
          <div className="h-[28rem]"><QueuePreview start={exampleTicket()} /></div>
        </section>
        <section className="grid gap-8 border-t border-line py-12 md:grid-cols-3">
          {POINTS.map(({ icon: Icon, title, text }) => (
            <div key={title}>
              <Icon className="size-6 text-accent" aria-hidden="true" />
              <h2 className="mt-3 text-lg font-medium text-balance">{t(title)}</h2>
              <p className="mt-1.5 text-pretty text-muted">{t(text)}</p>
            </div>
          ))}
        </section>
      </main>
      <footer className="border-t border-line">
        <div className="mx-auto flex w-full max-w-6xl flex-wrap justify-between gap-x-8 gap-y-2 px-5 py-6 text-sm text-muted sm:px-8">
          <p>{name}{tagline && ` · ${tagline}`}</p>
          <p>{t("footer.text")}</p>
        </div>
      </footer>
    </>
  );
}
