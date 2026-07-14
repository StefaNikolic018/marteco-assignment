import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "High-Volume Activity Explorer Starter",
  description: "Deliberately inefficient high-volume Next.js assignment starter",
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
