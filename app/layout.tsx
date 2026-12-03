import type { Metadata } from "next";
import { Inter } from "next/font/google";
import Footer from "@/components/Footer";
import Header from "@/components/Header";
import "./globals.css";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });

export const metadata: Metadata = {
  title: "Sarai — stays that feel like yours",
  description: "Find and reserve homes, villas and rooms across India, with one all-in price.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={inter.variable}>
      <body className="font-sans antialiased max-md:pb-16">
        <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-bg focus:px-4 focus:py-2">
          Skip to content
        </a>
        <Header />
        <main id="main" className="min-h-[70vh] pb-16">
          {children}
        </main>
        <Footer />
      </body>
    </html>
  );
}
