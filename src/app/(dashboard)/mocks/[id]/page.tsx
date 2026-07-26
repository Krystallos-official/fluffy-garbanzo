"use client";

/**
 * Exam runner. ADHD-tuned exam conditions:
 *  - one question per screen (no scrolling wall of doom)
 *  - hideable countdown (anxiety dial)
 *  - answer rail with jump + auto-submit at zero
 *  - review screen explaining every single miss
 */

import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { api } from "@/lib/client";
import { getProblem } from "@/content/problems";
import type { Problem } from "@/content/types";
import { useToast } from "@/components/Toaster";
import { CardSkeleton, DifficultyDots, Progress } from "@/components/ui";

interface ExamData {
  id: number;
  title: string;
  description: string;
  duration_min: number;
  problem_ids: string[];
}

interface Result {
  score: number;
  total: number;
  results: { problemId: string; chosen: number; correct: boolean }[];
  reward: { delta: number; leveledUp: boolean; level: number };
}

export default function ExamRunner() {
  const params = useParams<{ id: string }>();
  const { toast, xp } = useToast();

  const [exam, setExam] = useState<ExamData | null>(null);
  const [notFound, setNotFound] = useState(false);
  const [phase, setPhase] = useState<"intro" | "running" | "review">("intro");
  const [idx, setIdx] = useState(0);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [remaining, setRemaining] = useState(0);
  const [showTimer, setShowTimer] = useState(true);
  const [result, setResult] = useState<Result | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const startRef = useRef(0);
  const answersRef = useRef<Record<string, number>>({});
  answersRef.current = answers;

  useEffect(() => {
    api<{ exam: ExamData }>(`/api/exams/${params.id}`)
      .then((d) => {
        setExam(d.exam);
        setRemaining(d.exam.duration_min * 60);
      })
      .catch(() => setNotFound(true));
  }, [params.id]);

  const problems: Problem[] = useMemo(
    () => (exam ? exam.problem_ids.map((id) => getProblem(id)).filter(Boolean) as Problem[] : []),
    [exam]
  );

  // countdown
  useEffect(() => {
    if (phase !== "running") return;
    const t = setInterval(() => {
      setRemaining((r) => {
        if (r <= 1) {
          clearInterval(t);
          submit(true);
          return 0;
        }
        return r - 1;
      });
    }, 1000);
    return () => clearInterval(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase]);

  const start = () => {
    startRef.current = Date.now();
    setPhase("running");
  };

  const choose = (pid: string, oi: number) => setAnswers((a) => ({ ...a, [pid]: oi }));

  const submit = async (auto = false) => {
    if (!exam || submitting) return;
    setSubmitting(true);
    try {
      const res = await api<Result>(`/api/exams/${exam.id}/submit`, {
        method: "POST",
        body: JSON.stringify({
          answers: answersRef.current,
          timeSpentSec: Math.round((Date.now() - startRef.current) / 1000),
        }),
      });
      setResult(res);
      setPhase("review");
      xp(res.reward.delta);
      if (auto) toast("⏰ Time! Paper auto-submitted.", "info");
      if (res.reward.leveledUp) setTimeout(() => toast(`🆙 LEVEL UP — level ${res.reward.level}!`, "xp"), 800);
    } catch (e: any) {
      toast(e.message, "error");
    } finally {
      setSubmitting(false);
    }
  };

  if (notFound)
    return (
      <div className="card p-10 text-center">
        <div className="text-4xl">🫥</div>
        <h2 className="mt-3 font-bold">Mock not found</h2>
        <Link href="/mocks" className="btn-ghost mt-4">← Back to mocks</Link>
      </div>
    );

  if (!exam)
    return (
      <div className="space-y-4">
        <CardSkeleton />
        <CardSkeleton />
      </div>
    );

  /* ------------------------------- INTRO -------------------------------- */
  if (phase === "intro") {
    return (
      <div className="mx-auto max-w-xl space-y-5">
        <Link href="/mocks" className="text-xs font-bold text-slate-500 hover:text-slate-300">← All mocks</Link>
        <div className="card p-7 text-center">
          <div className="text-4xl">📝</div>
          <h1 className="mt-3 text-2xl font-black">{exam.title}</h1>
          <p className="mt-2 text-sm text-slate-400">{exam.description}</p>
          <div className="mt-5 flex justify-center gap-2">
            <span className="chip bg-ink-800 text-slate-300 ring-1 ring-ink-600">⏱ {exam.duration_min} min</span>
            <span className="chip bg-ink-800 text-slate-300 ring-1 ring-ink-600">❓ {problems.length} problems</span>
            <span className="chip bg-ink-800 text-slate-300 ring-1 ring-ink-600">🧮 ~{Math.round((exam.duration_min / problems.length) * 60)}s each</span>
          </div>
          <div className="mt-5 rounded-xl border border-ink-600/60 bg-ink-850 p-4 text-left text-sm text-slate-400">
            <div className="mb-1 font-bold text-slate-200">🧠 ADHD exam protocol</div>
            One question per screen. Skip freely — the rail at the bottom remembers everything. Hide the
            timer if it stresses you. Unanswered = wrong, so guess at the end.
          </div>
          <button onClick={start} className="btn-lime mt-6 w-full py-3.5 text-base">
            🚦 Start the clock
          </button>
        </div>
      </div>
    );
  }

  /* ------------------------------- REVIEW ------------------------------- */
  if (phase === "review" && result) {
    const pct = Math.round((result.score / result.total) * 100);
    const mins = Math.floor((exam.duration_min * 60 - remaining) / 60);
    return (
      <div className="mx-auto max-w-3xl space-y-6">
        <div className="card p-7 text-center">
          <div className="text-5xl">{pct >= 70 ? "🏆" : pct >= 40 ? "💪" : "🌱"}</div>
          <h1 className="mt-3 text-3xl font-black">
            {result.score}/{result.total}
            <span className="ml-2 text-lg text-slate-400">({pct}%)</span>
          </h1>
          <p className="mt-1 text-sm text-slate-400">
            {pct >= 70 ? "Medal pace. Seriously." : pct >= 40 ? "Solid — the misses below are your free marks." : "Every miss here is a mark you get back next time."}
          </p>
          <div className="mt-3 inline-block rounded-xl bg-lime-neon/10 px-4 py-2 text-sm font-black text-lime-neon ring-1 ring-lime-neon/30">
            +{result.reward.delta} XP banked
          </div>
          <div className="mt-5 flex justify-center gap-3">
            <Link href="/mocks" className="btn-ghost">← More mocks</Link>
            <button onClick={() => window.location.reload()} className="btn-primary">Retake paper</button>
          </div>
        </div>

        {result.results.map((r, i) => {
          const p = getProblem(r.problemId);
          if (!p) return null;
          return (
            <div key={i} className={`card border-l-4 p-5 ${r.correct ? "border-l-teal-400" : "border-l-rose-400"}`}>
              <div className="flex items-center justify-between gap-3">
                <h3 className="font-bold text-slate-100">
                  {r.correct ? "✅" : "❌"} Q{i + 1} · {p.title}
                </h3>
                <DifficultyDots n={p.difficulty} />
              </div>
              <p className="mt-2 text-sm text-slate-400">{p.statement}</p>
              <div className="mt-3 space-y-1.5">
                {p.options.map((opt, oi) => {
                  let cls = "block w-full rounded-lg border px-3 py-2 text-left text-sm ";
                  if (oi === p.answer) cls += "border-teal-500/60 bg-teal-950/40 text-teal-200";
                  else if (oi === r.chosen) cls += "border-rose-500/60 bg-rose-950/40 text-rose-200";
                  else cls += "border-ink-700 bg-ink-900 text-slate-500";
                  return (
                    <span key={oi} className={cls}>
                      <span className="mr-2 font-mono text-xs font-bold opacity-60">{String.fromCharCode(65 + oi)}</span>
                      {opt}
                      {oi === p.answer && " ✓"}
                      {oi === r.chosen && oi !== p.answer && " ← your pick"}
                    </span>
                  );
                })}
              </div>
              <div className="mt-3 rounded-lg border border-photon-500/30 bg-photon-950/30 px-3 py-2.5 text-sm text-photon-100">
                <span className="font-bold">Why: </span>
                {p.solution}
              </div>
            </div>
          );
        })}
      </div>
    );
  }

  /* ------------------------------- RUNNING ------------------------------ */
  const p = problems[idx];
  const answeredCount = Object.keys(answers).length;
  const mm = String(Math.floor(remaining / 60)).padStart(2, "0");
  const ss = String(remaining % 60).padStart(2, "0");

  return (
    <div className="mx-auto max-w-3xl space-y-5">
      {/* header: title, timer, progress */}
      <div className="card flex flex-wrap items-center justify-between gap-3 p-4">
        <div>
          <div className="text-sm font-black text-slate-100">{exam.title}</div>
          <div className="text-xs text-slate-500">
            Question {idx + 1} of {problems.length} · {answeredCount} answered
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setShowTimer((s) => !s)}
            className="rounded-lg bg-ink-800 px-2.5 py-1.5 text-xs font-bold text-slate-400 hover:bg-ink-700"
            title={showTimer ? "Hide timer (less anxiety)" : "Show timer"}
          >
            {showTimer ? "🙈 hide" : "👁 show"}
          </button>
          <div
            className={`rounded-xl px-3.5 py-1.5 font-mono text-lg font-black tabular-nums ${
              remaining < 60 ? "animate-pulse bg-rose-950/60 text-rose-300" : "bg-ink-800 text-slate-200"
            }`}
          >
            {showTimer ? `${mm}:${ss}` : "⏳"}
          </div>
        </div>
      </div>

      <Progress pct={(answeredCount / problems.length) * 100} barClass="bg-gradient-to-r from-photon-500 to-lime-neon" />

      {/* the question */}
      <div className="card p-6" key={p.id}>
        <div className="flex flex-wrap items-center gap-2">
          <span className="chip bg-ink-800 text-slate-400 ring-1 ring-ink-600">{p.source}</span>
          <DifficultyDots n={p.difficulty} />
        </div>
        <h2 className="mt-3 text-lg font-bold text-slate-100">{p.title}</h2>
        <p className="prose-lite mt-2 whitespace-pre-line">{p.statement}</p>
        <div className="mt-5 grid gap-2">
          {p.options.map((opt, oi) => {
            const picked = answers[p.id] === oi;
            return (
              <button
                key={oi}
                onClick={() => choose(p.id, oi)}
                className={`w-full rounded-xl border px-4 py-3 text-left text-sm font-medium transition-all ${
                  picked
                    ? "border-photon-400 bg-photon-600/25 text-slate-100 ring-1 ring-photon-400/50"
                    : "border-ink-600/70 bg-ink-850 text-slate-300 hover:border-photon-500/40 hover:bg-ink-800"
                }`}
              >
                <span className="mr-2 font-mono text-xs font-bold text-slate-500">{String.fromCharCode(65 + oi)}</span>
                {opt}
              </button>
            );
          })}
        </div>
      </div>

      {/* nav rail */}
      <div className="card p-4">
        <div className="flex flex-wrap justify-center gap-1.5">
          {problems.map((q, i) => (
            <button
              key={q.id}
              onClick={() => setIdx(i)}
              className={`grid h-9 w-9 place-items-center rounded-lg text-xs font-black transition-colors ${
                i === idx
                  ? "bg-photon-600 text-white ring-2 ring-photon-400/60"
                  : answers[q.id] !== undefined
                    ? "bg-teal-600/25 text-teal-300"
                    : "bg-ink-800 text-slate-500 hover:bg-ink-700"
              }`}
            >
              {i + 1}
            </button>
          ))}
        </div>
        <div className="mt-4 flex items-center justify-between">
          <button onClick={() => setIdx((i) => Math.max(0, i - 1))} disabled={idx === 0} className="btn-ghost">
            ← Back
          </button>
          {idx < problems.length - 1 ? (
            <button onClick={() => setIdx((i) => i + 1)} className="btn-primary">
              Next →
            </button>
          ) : (
            <button onClick={() => submit(false)} disabled={submitting} className="btn-lime">
              {submitting ? "Scoring…" : `Submit paper (${answeredCount}/${problems.length})`}
            </button>
          )}
        </div>
        {answeredCount < problems.length && idx === problems.length - 1 && (
          <p className="mt-2 text-center text-xs text-amber-300">
            ⚠️ {problems.length - answeredCount} unanswered — tap the rail to jump back, or submit and guess next time.
          </p>
        )}
      </div>
    </div>
  );
}
