import type { Metadata, Viewport } from "next";
import { Cinzel, Geist } from "next/font/google";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import "./globals.css";

const geistSans = Geist({ variable: "--font-geist-sans", subsets: ["latin"] });
const cinzel = Cinzel({ variable: "--font-cinzel", subsets: ["latin"], weight: ["600", "700", "800"] });

export const metadata: Metadata = {
  title: "Global Master Casino — Crash, Slots, Roulette, Blackjack, Mines & Dice",
  description:
    "A professional online casino experience with six fully playable games and stake-tier tables. Play with free virtual chips — no real money.",
};

export const viewport: Viewport = {
  themeColor: "#0a1c16",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${geistSans.variable} ${cinzel.variable} bg-background h-full antialiased`}>
      <body className="min-h-full flex flex-col font-sans">
        <SiteHeader />
        <main className="flex-1">{children}</main>
        <SiteFooter />
      </body>
    </html>
  );
}
