import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Aarogya Pharmacy | Trusted care, closer to you",
  description: "A professional pharmacy information and medicine availability website demo.",
  robots: { index: false, follow: false },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
