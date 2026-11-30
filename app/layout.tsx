import type { Metadata } from "next";
import { Manrope } from "next/font/google";
import Header from "@/components/Header";
import "./globals.css";

const manrope = Manrope({ subsets: ["latin"], variable: "--font-manrope" });

export const metadata: Metadata = {
  title: "Sarai — stays that feel like yours",
  description: "Find and reserve homes, villas and rooms across India, with one all-in price.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={manrope.variable}>
      <body className="font-sans antialiased">
        <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-bg focus:px-4 focus:py-2">
          Skip to content
        </a>
        <Header />
        <main id="main" className="mx-auto min-h-[70vh] max-w-7xl px-4 pb-16 sm:px-6">
          {children}
        </main>
        <footer className="border-t border-border bg-surface">
          <div className="mx-auto flex max-w-7xl flex-col gap-2 px-4 py-8 text-sm text-muted sm:flex-row sm:justify-between sm:px-6">
            <p>© 2026 Sarai. Demo build on sample data.</p>
            <p>Every price shown is the full price for your stay.</p>
          </div>
        </footer>
      </body>
    </html>
  );
}
