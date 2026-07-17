import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "High-Volume Activity Explorer",
  description: "A server-driven activity explorer optimized for high-volume datasets",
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
