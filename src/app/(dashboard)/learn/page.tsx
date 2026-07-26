"use client";

/** Learn hub: the six olympiad topics as quests, each a stack of micro-lessons. */

import Link from "next/link";
import { useEffect, useState } from "react";
import { api } from "@/lib/client";
import { TOPICS } from "@/content/topics";
import { CardSkeleton, Progress } from "@/components/ui";

export default function LearnPage() {
  const [progress, setProgress] = useState<Record<string, boolean> | null>(null);

  useEffect(() => {
    api<{ progress: Record<string, boolean> }>("/api/learn")
      .then((d) => setProgress(d.progress))
      .catch(() => setProgress({}));
  }, []);

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-2xl font-black tracking-tight sm:text-3xl">📚 Learn</h1>
        <p className="mt-1 max-w-2xl text-sm text-slate-400">
          The whole olympiad syllabus, chopped into 2–4 minute lessons. One idea per card, formula in a
          box, brain-trap warnings included. Start anywhere — momentum beats planning.
        </p>
      </header>

      {!progress ? (
        <div className="grid gap-5 md:grid-cols-2">
          {[...Array(6)].map((_, i) => (
            <CardSkeleton key={i} />
          ))}
        </div>
      ) : (
        <div className="grid gap-5 md:grid-cols-2">
          {TOPICS.map((t) => {
            const done = t.lessons.filter((l) => progress[l.id]).length;
            const pct = (done / t.lessons.length) * 100;
            const firstUndone = t.lessons.find((l) => !progress[l.id]) || t.lessons[0];
            return (
              <Link
                key={t.id}
                href={`/learn/${t.id}`}
                className="card group overflow-hidden transition-all hover:-translate-y-1 hover:shadow-2xl hover:shadow-photon-900/30"
              >
                <div className={`h-1.5 w-full bg-gradient-to-r ${t.color}`} />
                <div className="p-5">
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-3">
                      <span className={`grid h-12 w-12 place-items-center rounded-2xl bg-gradient-to-br ${t.color} text-2xl shadow-lg`}>
                        {t.emoji}
                      </span>
                      <div>
                        <h2 className="font-black text-slate-100">{t.title}</h2>
                        <p className="text-xs text-slate-500">
                          {t.lessons.length} micro-lessons · ~{t.lessons.reduce((a, l) => a + l.minutes, 0)} min total
                        </p>
                      </div>
                    </div>
                    {done === t.lessons.length && <span className="text-xl">🏅</span>}
                  </div>

                  <p className="mt-3 text-sm text-slate-400">{t.blurb}</p>

                  <div className="mt-4 flex items-center gap-3">
                    <Progress pct={pct} className="h-2" barClass={`bg-gradient-to-r ${t.color}`} />
                    <span className="shrink-0 font-mono text-xs text-slate-500">
                      {done}/{t.lessons.length}
                    </span>
                  </div>

                  <div className="mt-4 flex items-center justify-between text-sm">
                    <span className="font-bold text-photon-300 group-hover:text-photon-200">
                      {done === 0 ? "Start quest →" : done === t.lessons.length ? "Review →" : `Continue: ${firstUndone.title} →`}
                    </span>
                    {done > 0 && done < t.lessons.length && (
                      <span className="chip bg-lime-neon/10 text-lime-neon ring-1 ring-lime-neon/30">🔥 on a roll</span>
                    )}
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
