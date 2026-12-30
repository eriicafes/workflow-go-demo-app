import type { Metadata } from "next";
import { Bricolage_Grotesque, Geist_Mono } from "next/font/google";
import Link from "next/link";
import { NuqsAdapter } from "nuqs/adapters/next/app";
import "./globals.css";

const sans = Bricolage_Grotesque({ subsets: ["latin"], variable: "--font-bricolage" });
const mono = Geist_Mono({ subsets: ["latin"], variable: "--font-geist-mono" });

export const metadata: Metadata = {
  title: { default: "Durable Goods", template: "%s | Durable Goods" },
  description: "A shop whose orders are durable workflows, written in Go and served by Next.js",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${sans.variable} ${mono.variable}`}>
      <body>
        <header className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-x-8 gap-y-2 px-5 py-5">
          <Link href="/" className="rotate-[-1.5deg] bg-tape px-3 py-1 text-lg font-bold text-ink">
            Durable Goods
          </Link>
          <nav className="flex gap-6 font-medium">
            <Link href="/" className="underline-offset-4 hover:underline">
              Shop
            </Link>
            <Link href="/orders" className="underline-offset-4 hover:underline">
              Orders
            </Link>
          </nav>
        </header>
        <main className="mx-auto max-w-6xl px-5 pt-6 pb-20">
          <NuqsAdapter>{children}</NuqsAdapter>
        </main>
      </body>
    </html>
  );
}
