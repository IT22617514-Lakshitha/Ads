import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Sri Hub — Premium Classifieds & Personal Ads in Sri Lanka",
  description:
    "Discover the best local ads in Sri Lanka. From personal ads to real estate, vehicles, and professional services.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
