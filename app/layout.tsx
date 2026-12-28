import { ViewTransition } from "react";
import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { SpeedInsights } from "@vercel/speed-insights/next";
import Header from "@/components/Header";
import { person, siteUrl } from "@/lib/content";
import "./globals.css";

const mona = localFont({
  src: "./fonts/mona-sans.woff2",
  weight: "200 900",
  variable: "--mona",
  display: "swap",
  declarations: [{ prop: "font-stretch", value: "75% 125%" }],
});

const title = `${person.name}, ${person.role.toLowerCase()} in ${person.city}`;
const description =
  "Full stack developer working in React, Next.js, FastAPI, SQL and AWS. See the real projects, the skills and the experience, or download the resume.";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: { default: title, template: `%s | ${person.name}` },
  description,
  alternates: { canonical: "/" },
  authors: [{ name: person.name }],
  openGraph: { title, description, url: "/", siteName: person.name, type: "website", locale: "en_IN" },
  twitter: { card: "summary_large_image", title, description },
};

export const viewport: Viewport = { themeColor: "#040a1c", colorScheme: "dark" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={mona.variable}>
      <body>
        <a className="skip" href="/#projects">Skip to projects</a>
        <Header />
        <ViewTransition>{children}</ViewTransition>
        <SpeedInsights />
      </body>
    </html>
  );
}
