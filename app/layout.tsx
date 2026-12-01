import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Gusteau's Kitchen | Kitchen Display System & POS",
  description: "Real-time kitchen display and waitstaff point-of-sale system inspired by Parisian bistro warmth.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning className={`h-full ${inter.variable}`}>
      <body
        suppressHydrationWarning
        className="min-h-full flex flex-col bg-[#FAF6EE] text-[#2B2623]"
      >
        {children}
      </body>
    </html>
  );
}
