import type { Metadata } from "next";
import "@fontsource-variable/dm-sans";
import "@fontsource-variable/manrope";
import "./globals.css";

export const metadata: Metadata = {
  title: "Lofi Study Clock — Pomodoro Timer & Focus Music",
  description:
    "Set a focus timer, take a break, and study with lofi beats in a rainy Tokyo library. Free, with no account required.",
  icons: { icon: "/cat.svg" },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
