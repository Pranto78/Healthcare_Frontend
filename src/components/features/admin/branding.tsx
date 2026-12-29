"use client";

import { ImageIcon, Palette, Trash2, Type } from "lucide-react";
import { useRouter } from "next/navigation";
import { type FormEvent, useState } from "react";
import { useSite } from "@/components/layout/site-provider";
import { Button } from "@/components/ui/button";
import { Field, FormError } from "@/components/ui/field";
import { IconButton } from "@/components/ui/icon-button";
import { Panel } from "@/components/ui/panel";
import { Select } from "@/components/ui/select";
import { api } from "@/lib/api";
import { type TextKey, TEXTS } from "@/lib/texts";
import { COLOR_LABELS, type ColorName, type Colors, colorsOf, contrast, cssVariables, PRESETS } from "@/lib/themes";
import { useAction } from "@/lib/use-load";

const IMAGES = [
  { kind: "logo", label: "Logo", hint: "Next to the name. PNG, JPG or WEBP." },
  { kind: "icon", label: "Small icon", hint: "In the narrow menu. PNG, JPG or WEBP." },
  { kind: "favicon", label: "Browser tab icon", hint: "PNG, JPG, WEBP or ICO." },
] as const;

const PLACES: Record<string, string> = { landing: "Start page", login: "Login page", menu: "Menu", footer: "Footer" };

/** "landing.oneTitle" becomes "Start page: one title". */
const textLabel = (key: string) => {
  const [place, name] = key.split(".");
  return `${PLACES[place] ?? place}: ${name.replace(/([A-Z])/g, " $1").toLowerCase()}`;
};

export function Branding() {
  const site = useSite();
  return (
    <div className="grid items-start gap-4 xl:grid-cols-2">
      {/* A new version means someone saved: start again from what is stored. */}
      <Look key={site.version} />
      <div className="flex flex-col gap-4">
        <Images />
        <Texts />
      </div>
    </div>
  );
}

function Look() {
  const router = useRouter();
  const site = useSite();
  const { busy, error, run } = useAction();
  const [preset, setPreset] = useState(site.preset);
  const [changes, setChanges] = useState<Partial<Colors>>(site.colors);
  const colors = colorsOf(preset, changes);
  const names = Object.keys(COLOR_LABELS) as ColorName[];
  const weak = (["text", "muted", "silver", "accent"] as const).filter((name) => contrast(colors[name], colors.surface) < 4.5);

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    void run(async () => {
      await api("/settings/branding", { method: "PUT", body: { name: form.get("name"), tagline: form.get("tagline"), preset, colors: changes, version: site.version } });
      router.refresh();
    });
  }

  return (
    <Panel title="Name and colours" icon={<Palette />}>
      <form onSubmit={onSubmit} className="flex flex-col gap-4 px-4 pb-4">
        <Field label="Name" name="name" defaultValue={site.name} required minLength={2} maxLength={60} />
        <Field label="Tagline" name="tagline" defaultValue={site.tagline} maxLength={120} />
        <Select label="Theme" value={preset} onChange={(event) => { setPreset(event.target.value); setChanges({}); }}>
          {Object.entries(PRESETS).map(([key, { label }]) => <option key={key} value={key}>{label}</option>)}
        </Select>
        <div className="grid gap-3 sm:grid-cols-2">
          {names.map((name) => (
            <label key={name} className="flex items-center gap-3 text-sm">
              <input type="color" value={colors[name]} onChange={(event) => setChanges({ ...changes, [name]: event.target.value })} className="h-9 w-12 shrink-0 cursor-pointer rounded-lg border border-line-strong bg-surface p-1" />
              {COLOR_LABELS[name]}
            </label>
          ))}
        </div>
        {weak.length > 0 && (
          <p role="status" className="rounded-lg bg-danger-surface px-3 py-2.5 text-sm text-danger">
            Hard to read on cards: {weak.map((name) => COLOR_LABELS[name].toLowerCase()).join(", ")}. Choose a stronger difference.
          </p>
        )}
        <div style={{ ...cssVariables(colors), background: colors.bg, color: colors.text }} className="rounded-xl border border-line p-4" aria-label="Preview">
          <div className="rounded-lg border border-line p-4" style={{ background: colors.surface }}>
            <p className="font-medium">Preview</p>
            <p className="text-sm" style={{ color: colors.muted }}>This is how a card looks.</p>
            <span className="mt-3 inline-block rounded-lg px-3 py-2 text-sm font-medium" style={{ background: "var(--accent)", color: "var(--on-accent)" }}>Button</span>
          </div>
        </div>
        <FormError message={error} />
        <div className="flex flex-wrap justify-end gap-2">
          {Object.keys(changes).length > 0 && <Button variant="quiet" onClick={() => setChanges({})} type="button">Use the theme&apos;s own colours</Button>}
          <Button type="submit" busy={busy} busyLabel="Saving…">Save</Button>
        </div>
      </form>
    </Panel>
  );
}

function Images() {
  const router = useRouter();
  const { assets } = useSite();
  const { busy, error, run, setError } = useAction();
  const change = (kind: string, file?: File) => {
    if (file && file.size > 512 * 1024) {
      setError("This image is larger than 512 KB. Choose a smaller one.");
      return;
    }
    void run(async () => {
      await api(`/settings/assets/${kind}`, file ? { method: "PUT", body: file } : { method: "DELETE" });
      router.refresh();
    });
  };
  return (
    <Panel title="Images" icon={<ImageIcon />}>
      <ul>
        {IMAGES.map(({ kind, label, hint }) => (
          <li key={kind} className="flex flex-wrap items-center gap-3 border-t border-line px-4 py-3 text-sm">
            <span className="grid size-11 place-items-center overflow-hidden rounded-lg border border-line bg-canvas">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              {assets[kind] ? <img src={assets[kind]} alt="" className="max-h-full max-w-full object-contain" /> : <ImageIcon className="size-4 text-muted" aria-hidden="true" />}
            </span>
            <span className="min-w-40 flex-1"><span className="block font-medium">{label}</span><span className="text-muted">{hint} Up to 512 KB.</span></span>
            <label className="cursor-pointer rounded-lg border border-line px-3 py-2 font-medium focus-within:outline-2 focus-within:outline-accent hover:border-line-strong">
              {assets[kind] ? "Replace" : "Upload"}
              <input type="file" disabled={busy} accept="image/png,image/jpeg,image/webp,.ico" aria-label={`Upload: ${label}`} className="sr-only" onChange={(event) => { const [file] = event.target.files ?? []; if (file) change(kind, file); event.target.value = ""; }} />
            </label>
            {assets[kind] && <IconButton icon={Trash2} label="Remove and use the default" of={label} variant="danger" disabled={busy} onClick={() => change(kind)} />}
          </li>
        ))}
      </ul>
      {error && <div className="p-4 pt-1"><FormError message={error} /></div>}
    </Panel>
  );
}

function Texts() {
  const router = useRouter();
  const { t, texts } = useSite();
  const { busy, error, run } = useAction();
  const [saved, setSaved] = useState(false);
  const keys = Object.keys(TEXTS) as TextKey[];

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const changed = keys
      .map((key) => ({ key, value: String(form.get(key) ?? "").trim() }))
      .filter(({ key, value }) => value !== t(key))
      // Typing the default again, or nothing, goes back to the default.
      .map(({ key, value }) => ({ key, value: value === TEXTS[key] ? "" : value }));
    void run(async () => {
      if (changed.length) await api("/settings/texts", { method: "PUT", body: { texts: changed } });
      setSaved(true);
      router.refresh();
    });
  }

  return (
    <Panel title="Texts" icon={<Type />}>
      <form key={JSON.stringify(texts)} onSubmit={onSubmit} onChange={() => setSaved(false)} className="flex flex-col">
        <div className="scroll-panel flex max-h-96 flex-col gap-4 overflow-y-auto border-y border-line p-4">
          {keys.map((key) => <Field key={key} label={textLabel(key)} name={key} defaultValue={t(key)} placeholder={TEXTS[key]} maxLength={500} />)}
        </div>
        <div className="flex flex-col gap-3 p-4">
          <p className="text-sm text-muted">Empty a text to get the default back.</p>
          <FormError message={error} />
          {saved && <p role="status" className="text-sm text-accent">Texts saved.</p>}
          <Button type="submit" variant="quiet" busy={busy} busyLabel="Saving…">Save texts</Button>
        </div>
      </form>
    </Panel>
  );
}
