"use client";

/**
 * One problem, instant feedback, dopamine delivered.
 * Flow: read → answer → instant color feedback → hint or full solution → XP floats.
 */

import { useState } from "react";
import { api } from "@/lib/client";
import { useToast } from "./Toaster";
import { DifficultyDots } from "./ui";

export interface ProblemShape {
  id: string;
  topicId: string;
  title: string;
  difficulty: number;
  source: string;
  statement: string;
  options: string[];
  answer: number;
  hint: string;
  solution: string;
  tags: string[];
  kind?: "seeded" | "custom";
  stats?: { tries: number; solved: number };
  onDelete?: () => void;
}

export default function ProblemCard({ problem, onSolved }: { problem: ProblemShape; onSolved?: () => void }) {
  const { toast, xp } = useToast();
  const [chosen, setChosen] = useState<number | null>(null);
  const [result, setResult] = useState<null | { correct: boolean; reward: { delta: number } }>(null);
  const [showHint, setShowHint] = useState(false);
  const [showSolution, setShowSolution] = useState(false);
  const [busy, setBusy] = useState(false);

  const submit = async (i: number) => {
    if (result || busy) return;
    setBusy(true);
    setChosen(i);
    try {
      const res = await api<{ correct: boolean; reward: { delta: number } }>("/api/problems/solve", {
        method: "POST",
        body: JSON.stringify({ problemId: problem.id, chosen: i }),
      });
      setResult(res);
      xp(res.reward.delta);
      if (res.correct) {
        toast(res.correct ? "Correct! 💥" : "");
        onSolved?.();
      } else {
        toast("Not quite — peek at the hint 👀", "info");
      }
    } catch (e: any) {
      toast(e.message, "error");
      setChosen(null);
    } finally {
      setBusy(false);
    }
  };

  const optionClass = (i: number) => {
    const base = "w-full rounded-xl border px-4 py-3 text-left text-sm font-medium transition-all ";
    if (!result) {
      return (
        base +
        (chosen === i
          ? "border-photon-400 bg-photon-600/20 text-slate-100"
          : "border-ink-600/70 bg-ink-850 text-slate-300 hover:border-photon-500/50 hover:bg-ink-800")
      );
    }
    if (i === problem.answer) return base + "border-teal-500/60 bg-teal-950/40 text-teal-200";
    if (i === chosen) return base + "border-rose-500/60 bg-rose-950/40 text-rose-200";
    return base + "border-ink-700 bg-ink-900 text-slate-500 opacity-60";
  };

  return (
    <div className="card p-5">
      <div className="flex items-start justify-between gap-3">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="chip bg-ink-800 text-slate-400 ring-1 ring-ink-600">{problem.source}</span>
            <DifficultyDots n={problem.difficulty} />
          </div>
          <h3 className="mt-2 font-bold text-slate-100">{problem.title}</h3>
        </div>
        {problem.kind === "custom" && problem.onDelete && (
          <button
            onClick={problem.onDelete}
            className="rounded-lg p-1.5 text-slate-600 transition-colors hover:bg-rose-950/50 hover:text-rose-400"
            title="Delete your problem"
          >
            🗑
          </button>
        )}
      </div>

      <p className="prose-lite mt-3 whitespace-pre-line text-[15px] text-slate-300">{problem.statement}</p>

      <div className="mt-4 grid gap-2">
        {problem.options.map((opt, i) => (
          <button key={i} onClick={() => submit(i)} disabled={!!result || busy} className={optionClass(i)}>
            <span className="mr-2 font-mono text-xs font-bold text-slate-500">{String.fromCharCode(65 + i)}</span>
            {opt}
            {result && i === problem.answer && <span className="ml-2">✅</span>}
            {result && i === chosen && i !== problem.answer && <span className="ml-2">❌</span>}
          </button>
        ))}
      </div>

      {/* instant feedback zone */}
      {result && !result.correct && problem.hint && !showHint && (
        <button onClick={() => setShowHint(true)} className="btn-ghost mt-3 w-full text-amber-200">
          💡 Show hint (no XP lost — asking is smart)
        </button>
      )}
      {showHint && (
        <div className="mt-3 rounded-xl border border-amber-500/30 bg-amber-950/30 px-4 py-3 text-sm text-amber-200">
          💡 {problem.hint}
        </div>
      )}

      {result && (
        <div className="mt-3">
          {!showSolution ? (
            <button onClick={() => setShowSolution(true)} className="btn-ghost w-full">
              📖 {result.correct ? "See why it works" : "Show full solution"}
            </button>
          ) : (
            <div className="animate-slide-up rounded-xl border border-photon-500/30 bg-photon-950/30 px-4 py-3 text-sm leading-relaxed text-photon-100">
              <span className="font-bold">Solution · </span>
              {problem.solution || "No explanation provided."}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
