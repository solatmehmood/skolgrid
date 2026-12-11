import type { Metadata } from "next";
import React from "react";
import "./globals.css";
import "@/styles/site.css";
import { SiteHeader } from "@/components/marketing/SiteHeader";
import { SiteFooter } from "@/components/marketing/SiteFooter";

export const metadata: Metadata = {
  metadataBase: new URL("https://ilmchain.com"),
  title: {
    default: "Ilmchain — School Management For Every Campus",
    template: "%s · Ilmchain",
  },
  description:
    "Admissions, fee vouchers, attendance, accounts, staff and parent updates in one system for single-campus schools and multi-campus groups. Each campus keeps its own records.",
  keywords: [
    "school management software",
    "multi-campus school software",
    "school management system Pakistan",
    "fee vouchers",
    "attendance software",
    "parent portal",
  ],
  openGraph: {
    type: "website",
    siteName: "Ilmchain",
    title: "Ilmchain — School Management For Every Campus",
    description:
      "One system for single-campus schools and multi-campus groups, with per-campus records and role-based views.",
    url: "https://ilmchain.com",
  },
  robots: { index: true, follow: true },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link
          href="https://fonts.googleapis.com/css2?family=Outfit:wght@400;500;600;700;800;900&family=Inter:wght@300;400;500;600;700;800&family=JetBrains+Mono:wght@400;500;600&display=swap"
          rel="stylesheet"
        />
      </head>
      <body>
        <div className="sg-root">
          <SiteHeader />
          <main>{children}</main>
          <SiteFooter />
        </div>
      </body>
    </html>
  );
}
