import type { Metadata } from "next";
import { Geist, Newsreader } from "next/font/google";
import type { ReactNode } from "react";
import { SiteProvider } from "@/components/layout/site-provider";
import { defaultIcon } from "@/lib/default-icon";
import { getSite } from "@/lib/site";
import { colorsOf, cssVariables } from "@/lib/themes";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const newsreader = Newsreader({
  variable: "--font-newsreader",
  subsets: ["latin"],
});

export async function generateMetadata(): Promise<Metadata> {
  const { name, tagline, assets, preset, colors } = await getSite();
  return {
    title: { default: name, template: `%s | ${name}` },
    description: tagline || undefined,
    icons: { icon: assets.favicon ?? defaultIcon(colorsOf(preset, colors)) },
  };
}

export default async function RootLayout({ children }: { children: ReactNode }) {
  const site = await getSite();
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${newsreader.variable} h-full antialiased`}
      style={cssVariables(colorsOf(site.preset, site.colors))}
    >
      <body className="flex min-h-full flex-col font-sans">
        <SiteProvider site={site}>{children}</SiteProvider>
      </body>
    </html>
  );
}
