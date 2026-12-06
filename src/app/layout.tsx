import type { Metadata, Viewport } from "next";
import "./globals.css";
import { PwaRegistrar } from "@/components/layout/PwaRegistrar";
import { SplashScreen } from "@/components/layout/SplashScreen";

export const metadata: Metadata = {
  title: "Fabric Loop — Eco-Circular Textile Marketplace",
  description:
    "Marketplace kain sisa produksi (B2B) dan produk hasil rework (B2C) dalam satu ekosistem ekonomi sirkular.",
  manifest: "/manifest.json",
  icons: {
    icon: "/images/fabricloop_logonobg.png",
    apple: "/images/fabricloop_logo.jpeg",
  },
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "Fabric Loop",
  },
};

export const viewport: Viewport = {
  themeColor: "#86EFAC",
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id">
      <head>
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@400;500;600;700&display=swap"
        />
        <link
          rel="stylesheet"
          href="https://api.fontshare.com/v2/css?f[]=clash-display@500,600,700&display=swap"
        />
      </head>
      <body className="min-h-screen bg-[#F3EFE0] text-[var(--color-ink)]">
        <PwaRegistrar />
        <SplashScreen />
        <div className="mx-auto min-h-screen max-w-[480px] md:max-w-3xl lg:max-w-5xl bg-[var(--color-cream)] shadow-[0_0_40px_rgba(17,24,39,0.08)] relative">
          {children}
        </div>
      </body>
    </html>
  );
}
