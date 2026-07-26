"use client";

/** Leaderboard: podium up top, your row always visible, rank titles for flair. */

import { useEffect, useState } from "react";
import { api } from "@/lib/client";
import { CardSkeleton } from "@/components/ui";

interface Row {
  id: number;
  name: string;
  handle: string;
  avatar: string;
  xp: number;
  streak: number;
  rank: number;
  level: number;
  title: string;
}

export default function LeaderboardPage() {
  const [data, setData] = useState<{ top: Row[]; me: Row } | null>(null);

  useEffect(() => {
    api<{ top: Row[]; me: Row }>("/api/leaderboard")
      .then(setData)
      .catch(() => setData({ top: [], me: null as any }));
  }, []);

  if (!data)
    return (
      <div className="space-y-4">
        <div className="skeleton h-8 w-64 rounded-lg" />
        {[...Array(5)].map((_, i) => (
          <CardSkeleton key={i} />
        ))}
      </div>
    );

  const podium = data.top.slice(0, 3);
  const rest = data.top.slice(3);
  const medals = ["🥇", "🥈", "🥉"];
  const heights = ["h-28", "h-20", "h-16"];
  const order = [1, 0, 2]; // silver, gold, bronze visually

  return (
    <div className="space-y-8">
      <header>
        <h1 className="text-2xl font-black tracking-tight sm:text-3xl">🏆 Leaderboard</h1>
        <p className="mt-1 text-sm text-slate-400">
          XP from lessons, problems, mocks, flashcards and focus sprints. Healthy competition, zero shame — streaks reset, they don't punish.
        </p>
      </header>

      {/* podium */}
      {podium.length >= 3 && (
        <div className="card p-6">
          <div className="flex items-end justify-center gap-3 sm:gap-6">
            {order.map((i) => {
              const u = podium[i];
              return (
                <div key={u.id} className="flex w-24 flex-col items-center sm:w-32">
                  <div className="text-3xl sm:text-4xl">{u.avatar}</div>
                  <div className="mt-1 w-full truncate text-center text-sm font-black text-slate-100">{u.name}</div>
                  <div className="text-xs font-bold text-lime-neon">{u.xp.toLocaleString()} XP</div>
                  <div className={`mt-2 flex ${heights[i]} w-full flex-col items-center justify-start rounded-t-2xl bg-gradient-to-t ${i === 0 ? "from-amber-600/50 to-amber-400/25" : i === 1 ? "from-slate-500/40 to-slate-400/20" : "from-orange-700/40 to-orange-500/20"} pt-3`}>
                    <span className="text-2xl">{medals[i]}</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* full table */}
      <div className="card overflow-hidden">
        {data.top.map((u, i) => {
          const isMe = u.id === data.me.id;
          return (
            <div
              key={u.id}
              className={`flex items-center gap-3 border-b border-ink-700/50 px-4 py-3 last:border-0 ${isMe ? "bg-photon-600/15 ring-1 ring-inset ring-photon-500/40" : ""}`}
            >
              <span className={`w-8 text-center font-black ${i < 3 ? "text-lg" : "text-sm text-slate-500"}`}>
                {i < 3 ? medals[i] : i + 1}
              </span>
              <span className="grid h-9 w-9 place-items-center rounded-full bg-ink-800 text-lg ring-1 ring-ink-600">{u.avatar}</span>
              <div className="min-w-0 flex-1">
                <div className="truncate text-sm font-bold text-slate-100">
                  {u.name} {isMe && <span className="chip ml-1 bg-photon-600/30 text-photon-200 ring-1 ring-photon-400/50">you</span>}
                </div>
                <div className="truncate text-xs text-slate-500">
                  @{u.handle} · Lv {u.level} {u.title}
                </div>
              </div>
              <div className="text-right">
                <div className="font-black text-lime-neon">{u.xp.toLocaleString()}</div>
                <div className="text-[11px] text-amber-300">🔥 {u.streak}d</div>
              </div>
            </div>
          );
        })}
        {data.me.rank > data.top.length && (
          <div className="flex items-center gap-3 border-t border-photon-500/30 bg-photon-600/15 px-4 py-3">
            <span className="w-8 text-center text-sm font-black text-slate-400">{data.me.rank}</span>
            <span className="grid h-9 w-9 place-items-center rounded-full bg-ink-800 text-lg">{data.me.avatar}</span>
            <div className="flex-1 text-sm font-bold text-slate-100">{data.me.name} (you)</div>
            <div className="font-black text-lime-neon">{data.me.xp.toLocaleString()}</div>
          </div>
        )}
      </div>

      <p className="text-center text-xs text-slate-600">
        Rank titles unlock with levels: Curious Quark → … → Medal Machine. Grind focus sprints if you're impatient. 😉
      </p>
    </div>
  );
}
