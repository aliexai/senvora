import type { Metadata } from "next";
import type { ReactNode } from "react";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000"),
  title: {
    default: "SENVORA Technologies — Secure. Build. Innovate.",
    template: "%s | SENVORA Technologies",
  },
  description:
    "SENVORA Technologies delivers cybersecurity, software development, web solutions and digital innovation for modern businesses.",
  keywords: [
    "cybersecurity",
    "penetration testing",
    "software development",
    "POS system",
    "web development",
    "SENVORA",
  ],
  openGraph: {
    type: "website",
    siteName: "SENVORA Technologies",
    title: "SENVORA Technologies — Secure. Build. Innovate.",
    description:
      "Secure digital experiences, intelligent software solutions and modern applications that help businesses grow.",
  },
  robots: { index: true, follow: true },
};

const fontLinks = (
  <>
    <link rel="preconnect" href="https://fonts.googleapis.com" />
    <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
    <link
      rel="stylesheet"
      href="https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:wght@400;500;600&family=IBM+Plex+Sans:wght@400;500;600&family=Space+Grotesk:wght@500;600;700&display=swap"
    />
  </>
);

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <head>{fontLinks}</head>
      <body className="min-h-screen bg-white text-ink antialiased">{children}</body>
    </html>
  );
}
