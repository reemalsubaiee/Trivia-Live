import type { Metadata } from "next";
import { Baloo_Bhaijaan_2, Nunito } from "next/font/google";
import "./globals.css";

const nunito = Nunito({
  variable: "--font-nunito",
  subsets: ["latin"],
});

/** Rounded, playful display font that covers both Arabic and Latin, for headings. */
const baloo = Baloo_Bhaijaan_2({
  variable: "--font-baloo",
  subsets: ["arabic", "latin"],
});

export const metadata: Metadata = {
  title: "Trivia Live",
  description: "A trivia game with 24 categories, three difficulties and live questions from Open Trivia DB. 15 seconds per question; faster answers score more.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${nunito.variable} ${baloo.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
