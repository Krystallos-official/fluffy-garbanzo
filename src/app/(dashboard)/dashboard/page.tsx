"use client";

/**
 * Dashboard = zero-overwhelm command center.
 * One hero CTA ("do this next"), streak + level, topic progress,
 * weekly focus bars and the XP feed. Everything else is one click away.
 */

import Link from "next/link";
import { useEffect, useState } from "react";
import { api } from "@/lib/client";
import { CardSkeleton, Progress, StatCard } from "@/components/ui";
import { rankTitle } from "@/lib/xp";

interface Stats {
  user: { name: string; avatar: string; xp: number; streak: number; focus_minutes: number };
  level: { level: number; into: number; needed: number; pct: number };
  lessons: { done: number; total: number; nextLesson: { id: string; title: string; minutes: number; topicId: string } | null };
  problems: { solved: number; total: number };
  perTopic: { id: string; title: string; emoji: string; color: string; total: number; done: number }[];
  dueCards: number;
  focusWeek: { d: string; mins: number }[];
  xpFeed: { amount: number; reason: string; created_at: string }[];
}

export default function DashboardPage() {
  const [stats, setStats] = useState<Stats | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    api<Stats>("/api/stats")
      .then(setStats)
      .catch((e) => setError(e.message));
  }, []);

  if (error) return <div className="card p-8 text-center text-rose-300">⚠️ {error}</div>;
  if (!stats) return <DashboardSkeleton />;

  const { user, level, lessons } = stats;
  const maxFocus = Math.max(30, ...stats.focusWeek.map((d) => d.mins));
  const days = lastSevenDays();

  return (
    <div className="space-y-6">
      {/* greeting + hero next action */}
      <section className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-black tracking-tight sm:text-3xl">
            {greeting()}, {user.name.split(" ")[0]} {user.avatar}
          </h1>
          <p className="mt-1 text-sm text-slate-400">
            Level {level.level} · <span className="font-semibold text-photon-300">{rankTitle(level.level)}</span> · 🔥 {user.streak}-day streak
          </p>
          <div className="mt-3 flex max-w-md items-center gap-3">
            <Progress pct={level.pct} className="h-2.5" barClass="bg-gradient-to-r from-photon-500 to-lime-neon" />
            <span className="shrink-0 font-mono text-xs text-slate-500">
              {level.into}/{level.needed}
            </span>
          </div>
        </div>

        {lessons.nextLesson ? (
          <Link href={`/learn/${lessons.nextLesson.topicId}?lesson=${lessons.nextLesson.id}`} className="btn-lime shrink-0 px-6 py-4 text-base shadow-xl shadow-lime-neon/10">
            ⚡ Next: {lessons.nextLesson.title}
            <span className="ml-2 rounded-full bg-ink-950/20 px-2 py-0.5 text-xs">{lessons.nextLesson.minutes} min</span>
          </Link>
        ) : (
          <Link href="/practice" className="btn-lime shrink-0 px-6 py-4 text-base">
            🏆 All lessons done — drill problems!
          </Link>
        )}
      </section>

      {/* stat strip */}
      <section className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard emoji="📚" label="Lessons" value={`${lessons.done}/${lessons.total}`} sub="micro-lessons done" />
        <StatCard emoji="🎯" label="Problems solved" value={`${stats.problems.solved}/${stats.problems.total}`} sub="PYQ-style bank" />
        <StatCard emoji="🃏" label="Cards due" value={stats.dueCards} sub={stats.dueCards > 0 ? "your deck is calling" : "deck clear ✨"} />
        <StatCard emoji="⏱️" label="Focus minutes" value={user.focus_minutes} sub="lifetime deep work" />
      </section>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* topic progress */}
        <section className="card p-5 lg:col-span-2">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-bold text-slate-100">🗺️ Your olympiad map</h2>
            <Link href="/learn" className="text-xs font-bold text-photon-300 hover:text-photon-200">
              Open Learn →
            </Link>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            {stats.perTopic.map((t) => (
              <Link
                key={t.id}
                href={`/learn/${t.id}`}
                className="group rounded-xl border border-ink-700/60 bg-ink-850/60 p-4 transition-all hover:-translate-y-0.5 hover:border-photon-500/40"
              >
                <div className="flex items-center justify-between">
                  <span className="text-sm font-bold text-slate-200">
                    {t.emoji} {t.title}
                  </span>
                  <span className="font-mono text-xs text-slate-500">
                    {t.done}/{t.total}
                  </span>
                </div>
                <Progress
                  pct={(t.done / t.total) * 100}
                  className="mt-2.5"
                  barClass={`bg-gradient-to-r ${t.color}`}
                />
                <div className="mt-1.5 text-[11px] text-slate-500">
                  {t.done === t.total ? "✅ Mastered — go defend your title" : t.done === 0 ? "Untouched · 2-min lessons inside" : "In progress — keep rolling"}
                </div>
              </Link>
            ))}
          </div>
        </section>

        {/* right column: focus week + xp feed */}
        <div className="space-y-6">
          <section className="card p-5">
            <h2 className="mb-4 font-bold text-slate-100">⏱️ Focus this week</h2>
            <div className="flex h-28 items-end gap-2">
              {days.map((d) => {
                const entry = stats.focusWeek.find((w) => w.d === d.key);
                const mins = entry?.mins || 0;
                return (
                  <div key={d.key} className="flex flex-1 flex-col items-center gap-1.5">
                    <div className="flex w-full flex-1 items-end">
                      <div
                        className={`w-full rounded-t-md transition-all duration-700 ${mins > 0 ? "bg-gradient-to-t from-photon-600 to-teal-400" : "bg-ink-800"}`}
                        style={{ height: `${Math.max(6, (mins / maxFocus) * 100)}%` }}
                        title={`${mins} min`}
                      />
                    </div>
                    <span className="text-[10px] font-bold text-slate-500">{d.label}</span>
                  </div>
                );
              })}
            </div>
            <Link href="/focus" className="btn-ghost mt-4 w-full">
              ⏱️ Start a focus sprint
            </Link>
          </section>

          <section className="card p-5">
            <h2 className="mb-3 font-bold text-slate-100">✨ Recent XP</h2>
            {stats.xpFeed.length === 0 ? (
              <p className="text-sm text-slate-500">No XP yet — your first lesson is 3 minutes away.</p>
            ) : (
              <ul className="space-y-2.5">
                {stats.xpFeed.map((e, i) => (
                  <li key={i} className="flex items-start justify-between gap-3 text-sm">
                    <span className="min-w-0 truncate text-slate-400">{e.reason}</span>
                    <span className="shrink-0 font-black text-lime-neon">+{e.amount}</span>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}

function DashboardSkeleton() {
  return (
    <div className="space-y-6">
      <div className="space-y-3">
        <div className="skeleton h-8 w-72 rounded-lg" />
        <div className="skeleton h-3 w-96 max-w-full rounded" />
      </div>
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {[...Array(4)].map((_, i) => (
          <CardSkeleton key={i} />
        ))}
      </div>
      <div className="grid gap-6 lg:grid-cols-3">
        <CardSkeleton />
        <CardSkeleton />
      </div>
    </div>
  );
}

function greeting() {
  const h = new Date().getHours();
  if (h < 5) return "Late-night grind";
  if (h < 12) return "Good morning";
  if (h < 18) return "Good afternoon";
  return "Good evening";
}

function lastSevenDays() {
  const out: { key: string; label: string }[] = [];
  const names = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"];
  for (let i = 6; i >= 0; i--) {
    const d = new Date(Date.now() - i * 86400_000);
    out.push({ key: d.toISOString().slice(0, 10), label: names[d.getDay()] });
  }
  return out;
}
