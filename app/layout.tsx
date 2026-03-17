import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "PostPM — LinkedIn posts for Data Pros, in seconds",
  description: "Turn your project wins, lessons, and insights into polished LinkedIn posts. Built for data analysts, PMs, and BI managers.",
  openGraph: {
    title: "PostPM — LinkedIn posts for Data Pros",
    description: "Turn project wins into viral LinkedIn posts. 30 seconds, not 30 minutes.",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="antialiased">{children}</body>
    </html>
  );
}
