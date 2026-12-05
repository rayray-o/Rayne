import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import "./globals.css";

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL?.trim();

export const metadata: Metadata = {
  ...(siteUrl ? { metadataBase: new URL(siteUrl) } : {}),
  applicationName: "RAYNE",
  title: {
    default: "RAYNE — Discover your next story",
    template: "%s · RAYNE",
  },
  description:
    "A focused home for discovering films and series, keeping a personal library, and tracking what matters.",
  manifest: "/manifest.webmanifest",
  openGraph: {
    type: "website",
    siteName: "RAYNE",
    title: "RAYNE — Discover your next story",
    description:
      "A focused home for discovering films and series, keeping a personal library, and tracking what matters.",
    images: [{ url: "/opengraph-image", width: 1200, height: 630, alt: "RAYNE" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "RAYNE — Discover your next story",
    description: "A focused home for your media universe.",
    images: ["/opengraph-image"],
  },
  robots: {
    index: true,
    follow: true,
  },
};

export const viewport: Viewport = {
  themeColor: "#0B0B0F",
  colorScheme: "dark",
};

export default function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <html lang="en" className="dark">
      <body>{children}</body>
    </html>
  );
}
