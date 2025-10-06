import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { Toaster } from "@/components/ui/toaster";
import { ErrorBoundary } from "@/components/ErrorBoundary";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "CryptoBot Pro - Trading Automatizado de Memecoins",
  description: "Bot de auto-compra para memecoins con integración GMGN, wallet tracker, análisis anti-scam y sistema de simulación avanzado.",
  keywords: ["CryptoBot", "Trading Bot", "Memecoins", "Solana", "EVM", "GMGN", "DeFi", "Criptomonedas"],
  authors: [{ name: "CryptoBot Pro Team" }],
  openGraph: {
    title: "CryptoBot Pro - Trading Automatizado",
    description: "Bot avanzado para trading de memecoins con análisis inteligente y simulación",
    url: "http://localhost:3000",
    siteName: "CryptoBot Pro",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "CryptoBot Pro - Trading Automatizado",
    description: "Bot avanzado para trading de memecoins con análisis inteligente",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased bg-background text-foreground`}
      >
        <ErrorBoundary>
          {children}
        </ErrorBoundary>
        <Toaster />
      </body>
    </html>
  );
}
