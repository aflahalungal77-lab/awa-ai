import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "Praymart | Everyday shopping, made easy",
    template: "%s | Praymart",
  },
  description: "Discover everyday favourites at Praymart. Browse products or ask our AI shopping assistant.",
  applicationName: "Praymart",
  themeColor: "#63eeee",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
