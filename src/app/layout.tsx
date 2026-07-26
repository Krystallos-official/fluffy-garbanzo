import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Photon · Physics Olympiad Prep for ADHD Brains",
  description:
    "Micro-lessons, PYQ-style problems, manim-style animations, XP, leaderboards and mock tests — engineered for ADHD focus.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-ink-950 text-slate-200">{children}</body>
    </html>
  );
}
