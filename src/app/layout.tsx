// src/app/layout.tsx
// Root layout — applies global styles and fonts.

import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "StokDash — Stock Management Dashboard",
  description: "Modern inventory and stock management system with real-time updates",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="id">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
      </head>
      <body>{children}</body>
    </html>
  );
}
