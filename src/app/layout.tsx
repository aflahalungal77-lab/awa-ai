import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "AWA AI — AI Business Assistant",
  description: "A smart AI shopping assistant for modern businesses.",
  applicationName: "AWA AI",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
