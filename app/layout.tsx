import type { Metadata } from "next";
import { Noto_Sans_Gujarati, Noto_Serif_Devanagari, Source_Sans_3, Source_Serif_4 } from "next/font/google";
import "./globals.css";

const sans = Source_Sans_3({ variable: "--font-latin", subsets: ["latin", "latin-ext"] });
const serif = Source_Serif_4({ variable: "--font-latin-serif", subsets: ["latin", "latin-ext"] });
const devanagari = Noto_Serif_Devanagari({ variable: "--font-devanagari", subsets: ["devanagari"] });
const gujarati = Noto_Sans_Gujarati({ variable: "--font-gujarati", subsets: ["gujarati"] });

export const metadata: Metadata = {
  title: "Gita Assistant",
  description: "Write what is troubling you and find a fitting shlok from the Bhagavad Gita, in five languages.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${sans.variable} ${serif.variable} ${devanagari.variable} ${gujarati.variable}`}>
      <body>{children}</body>
    </html>
  );
}
