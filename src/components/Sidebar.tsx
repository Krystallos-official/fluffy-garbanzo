"use client";

/**
 * Dashboard sidebar — desktop rail + mobile bottom sheet.
 * Each item shows a tiny progress hint where it matters (learn, cards due).
 */

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { api } from "@/lib/client";
import { useToast } from "./Toaster";
import { Progress } from "./ui";

interface NavUser {
  id: number;
  name: string;
  handle: string;
  avatar: string;
  xp: number;
  streak: number;
}

const NAV = [
  { href: "/dashboard", label: "Dashboard", emoji: "🏠" },
  { href: "/learn", label: "Learn", emoji: "📚" },
  { href: "/practice", label: "Practice", emoji: "🎯" },
  { href: "/animations", label: "Animations", emoji: "🎬" },
  { href: "/mocks", label: "Mock Tests", emoji: "📝" },
  { href: "/flashcards", label: "Flashcards", emoji: "🃏" },
  { href: "/notes", label: "Notes", emoji: "🗒️" },
  { href: "/focus", label: "Focus Sprint", emoji: "⏱️" },
  { href: "/leaderboard", label: "Leaderboard", emoji: "🏆" },
];

export default function Sidebar({ user }: { user: NavUser }) {
  const pathname = usePathname();
  const router = useRouter();
  const { toast } = useToast();
  const [dueCards, setDueCards] = useState<number | null>(null);

  useEffect(() => {
    api<{ dueCount: number }>("/api/flashcards")
      .then((d) => setDueCards(d.dueCount))
      .catch(() => setDueCards(0));
  }, [pathname]);

  const logout = async () => {
    await api("/api/auth/logout", { method: "POST" }).catch(() => {});
    toast("Logged out. Your streak is safe.", "info");
    router.push("/login");
  };

  const isActive = (href: string) =>
    href === "/dashboard" ? pathname === "/dashboard" : pathname.startsWith(href);

  return (
    <>
      {/* Desktop sidebar */}
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-64 flex-col border-r border-ink-700/60 bg-ink-900/95 lg:flex">
        <Link href="/dashboard" className="flex items-center gap-2.5 px-6 py-5">
          <span className="grid h-9 w-9 place-items-center rounded-xl bg-gradient-to-br from-photon-500 to-photon-800 text-base shadow-lg shadow-photon-900/50">
            ⚛️
          </span>
          <div>
            <div className="text-base font-black leading-none tracking-tight">Photon</div>
            <div className="mt-0.5 text-[10px] font-semibold uppercase tracking-widest text-photon-300">
              olympiad · adhd
            </div>
          </div>
        </Link>

        <nav className="mt-2 flex-1 space-y-1 overflow-y-auto px-3">
          {NAV.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={`group flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold transition-colors ${
                isActive(item.href)
                  ? "bg-photon-600/20 text-photon-200 ring-1 ring-photon-500/40"
                  : "text-slate-400 hover:bg-ink-800 hover:text-slate-200"
              }`}
            >
              <span className="text-lg">{item.emoji}</span>
              <span className="flex-1">{item.label}</span>
              {item.href === "/flashcards" && !!dueCards && (
                <span className="chip bg-lime-neon/15 text-lime-neon ring-1 ring-lime-neon/30">{dueCards}</span>
              )}
            </Link>
          ))}
        </nav>

        <div className="border-t border-ink-700/60 p-4">
          <div className="mb-3 flex items-center gap-3">
            <span className="grid h-10 w-10 place-items-center rounded-full bg-ink-800 text-xl ring-1 ring-ink-600">
              {user.avatar}
            </span>
            <div className="min-w-0">
              <div className="truncate text-sm font-bold text-slate-100">{user.name}</div>
              <div className="truncate text-xs text-slate-500">@{user.handle}</div>
            </div>
          </div>
          <div className="mb-1.5 flex items-center justify-between text-xs">
            <span className="font-bold text-amber-300">🔥 {user.streak}-day streak</span>
            <span className="font-black text-lime-neon">{user.xp.toLocaleString()} XP</span>
          </div>
          <Progress pct={(user.xp % 500) / 5} barClass="bg-gradient-to-r from-photon-500 to-lime-neon" />
          <button
            onClick={logout}
            className="mt-3 w-full rounded-lg py-1.5 text-xs font-semibold text-slate-500 hover:bg-ink-800 hover:text-slate-300"
          >
            Log out
          </button>
        </div>
      </aside>

      {/* Mobile top bar */}
      <header className="fixed inset-x-0 top-0 z-40 flex items-center justify-between border-b border-ink-700/60 bg-ink-900/95 px-4 py-3 backdrop-blur lg:hidden">
        <Link href="/dashboard" className="flex items-center gap-2 font-black">
          <span className="grid h-8 w-8 place-items-center rounded-lg bg-gradient-to-br from-photon-500 to-photon-800 text-sm">⚛️</span>
          Photon
        </Link>
        <div className="flex items-center gap-3 text-sm font-bold">
          <span className="text-amber-300">🔥 {user.streak}</span>
          <span className="text-lime-neon">{user.xp.toLocaleString()} XP</span>
          <span className="text-xl">{user.avatar}</span>
        </div>
      </header>

      {/* Mobile bottom nav (5 most-used + more via dashboard) */}
      <nav className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-5 border-t border-ink-700/60 bg-ink-900/95 backdrop-blur lg:hidden">
        {NAV.slice(0, 4)
          .concat(NAV[8])
          .map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={`relative flex flex-col items-center gap-0.5 py-2.5 text-[10px] font-semibold ${
                isActive(item.href) ? "text-photon-300" : "text-slate-500"
              }`}
            >
              <span className="text-lg">{item.emoji}</span>
              {item.label.split(" ")[0]}
              {item.href === "/flashcards" && !!dueCards && (
                <span className="absolute right-3 top-1 h-2 w-2 rounded-full bg-lime-neon" />
              )}
            </Link>
          ))}
      </nav>
    </>
  );
}
