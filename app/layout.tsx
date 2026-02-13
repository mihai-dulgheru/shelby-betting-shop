import type { Metadata } from "next";
import { Oswald, Playfair_Display } from "next/font/google";
import "./globals.css";

const playfair = Playfair_Display({
  variable: "--font-playfair",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800", "900"],
  display: "swap",
});

const oswald = Oswald({
  variable: "--font-oswald",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "The Shelby Betting Shop | Valentine's Edition",
  description: "By Order of the Peaky Blinders - A wager you cannot lose.",
  authors: [{ name: "Mihai-Nicolae Dulgheru" }],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        className={`${playfair.variable} ${oswald.variable} film-grain smoke-overlay antialiased`}
      >
        {children}
      </body>
    </html>
  );
}
