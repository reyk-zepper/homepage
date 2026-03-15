import { Orbitron, JetBrains_Mono } from "next/font/google";
import "./globals.css";

const orbitron = Orbitron({
  variable: "--font-orbitron",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800", "900"],
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-jetbrains",
  subsets: ["latin"],
  weight: ["400", "500", "700"],
});

export const metadata = {
  title: "zepper.me — Reyk Zepper | AI Adoption Manager",
  description:
    "Digitale Visitenkarte von Reyk Zepper — AI Adoption Manager an der Schnittstelle zwischen Technologie, Organisation und praktischer KI-Umsetzung.",
  openGraph: {
    title: "zepper.me — Reyk Zepper",
    description: "AI Adoption Manager | Technology Enthusiast",
    url: "https://zepper.me",
    siteName: "zepper.me",
    type: "website",
  },
};

export default function RootLayout({ children }) {
  return (
    <html lang="de">
      <body className={`${orbitron.variable} ${jetbrainsMono.variable}`}>
        {children}
      </body>
    </html>
  );
}
