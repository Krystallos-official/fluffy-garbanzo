"use client";

/**
 * Practice hall: the PYQ-style bank with topic filters, plus CRUD for
 * user-created problems (add your own, delete your own).
 */

import { useCallback, useEffect, useState } from "react";
import { api } from "@/lib/client";
import { TOPICS } from "@/content/topics";
import ProblemCard, { type ProblemShape } from "@/components/ProblemCard";
import { useToast } from "@/components/Toaster";
import { CardSkeleton, DifficultyDots, EmptyState, Modal } from "@/components/ui";

export default function PracticePage() {
  const { toast } = useToast();
  const [problems, setProblems] = useState<ProblemShape[] | null>(null);
  const [filter, setFilter] = useState<string>("all");
  const [queue, setQueue] = useState<ProblemShape[]>([]);
  const [index, setIndex] = useState(0);
  const [createOpen, setCreateOpen] = useState(false);
  const [solvedCount, setSolvedCount] = useState(0);

  const load = useCallback(() => {
    api<{ problems: ProblemShape[] }>("/api/problems")
      .then((d) => setProblems(d.problems))
      .catch(() => setProblems([]));
  }, []);
  useEffect(load, [load]);

  // build a shuffled queue when filters change
  useEffect(() => {
    if (!problems) return;
    const pool = problems.filter((p) => filter === "all" || p.topicId === filter);
    setQueue([...pool].sort(() => Math.random() - 0.5));
    setIndex(0);
  }, [problems, filter]);

  const del = async (p: ProblemShape) => {
    if (!confirm(`Delete "${p.title}"? This can't be undone.`)) return;
    // optimistic removal
    const backup = problems;
    setProblems((ps) => ps?.filter((x) => x.id !== p.id) || null);
    try {
      await api(`/api/problems/${p.id}`, { method: "DELETE" });
      toast("Problem deleted 🗑", "info");
    } catch (e: any) {
      setProblems(backup);
      toast(e.message, "error");
    }
  };

  const current = queue[index];
  const withHandlers = (p: ProblemShape): ProblemShape =>
    p.kind === "custom" ? { ...p, onDelete: () => del(p) } : p;

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-black tracking-tight sm:text-3xl">🎯 Practice</h1>
          <p className="mt-1 max-w-xl text-sm text-slate-400">
            Original olympiad-style problems with instant feedback. Wrong answer? You get a hint, then the
            full solution — the loop takes seconds.
          </p>
        </div>
        <button onClick={() => setCreateOpen(true)} className="btn-ghost">
          ✏️ Add your own problem
        </button>
      </header>

      {/* topic filter chips */}
      <div className="flex flex-wrap gap-2">
        <FilterChip active={filter === "all"} onClick={() => setFilter("all")}>
          🌀 All topics
        </FilterChip>
        {TOPICS.map((t) => (
          <FilterChip key={t.id} active={filter === t.id} onClick={() => setFilter(t.id)}>
            {t.emoji} {t.title}
          </FilterChip>
        ))}
      </div>

      {!problems ? (
        <div className="grid gap-5 md:grid-cols-2">
          {[...Array(2)].map((_, i) => (
            <CardSkeleton key={i} />
          ))}
        </div>
      ) : queue.length === 0 ? (
        <EmptyState
          emoji="🌵"
          title="No problems here yet"
          hint="Try another topic, or add your own problem — teaching the machine is elite revision."
          action={
            <button onClick={() => setCreateOpen(true)} className="btn-primary">
              ✏️ Create a problem
            </button>
          }
        />
      ) : (
        <>
          {/* progress rail */}
          <div className="flex items-center gap-3 text-xs font-bold text-slate-500">
            <span>
              Problem {index + 1} of {queue.length}
            </span>
            <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-ink-800">
              <div
                className="h-full rounded-full bg-gradient-to-r from-photon-500 to-lime-neon transition-all duration-500"
                style={{ width: `${(index / queue.length) * 100}%` }}
              />
            </div>
            <span className="text-teal-300">✓ {solvedCount} solved</span>
          </div>

          <div className="mx-auto max-w-3xl space-y-5">
            <ProblemCard
              key={current.id + index}
              problem={withHandlers(current)}
              onSolved={() => setSolvedCount((c) => c + 1)}
            />
            <div className="flex items-center justify-between">
              <button
                onClick={() => setIndex((i) => Math.max(0, i - 1))}
                disabled={index === 0}
                className="btn-ghost"
              >
                ← Previous
              </button>
              {index < queue.length - 1 ? (
                <button onClick={() => setIndex((i) => i + 1)} className="btn-primary">
                  Next problem →
                </button>
              ) : (
                <button
                  onClick={() => {
                    setQueue([...queue].sort(() => Math.random() - 0.5));
                    setIndex(0);
                    toast("Fresh shuffle — round two 🔀", "info");
                  }}
                  className="btn-lime"
                >
                  🔀 Shuffle & restart
                </button>
              )}
            </div>
          </div>
        </>
      )}

      <CreateProblemModal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        onCreated={() => {
          setCreateOpen(false);
          load();
        }}
      />
    </div>
  );
}

function FilterChip({ active, onClick, children }: { active: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      onClick={onClick}
      className={`chip transition-all ${
        active
          ? "bg-photon-600/30 text-photon-200 ring-1 ring-photon-400/60"
          : "bg-ink-800 text-slate-400 ring-1 ring-ink-600/60 hover:bg-ink-700 hover:text-slate-200"
      }`}
    >
      {children}
    </button>
  );
}

/* --------------------------- create-problem modal ------------------------ */

function CreateProblemModal({ open, onClose, onCreated }: { open: boolean; onClose: () => void; onCreated: () => void }) {
  const { toast, xp } = useToast();
  const empty = {
    title: "",
    statement: "",
    topicId: "mechanics",
    difficulty: 2,
    options: ["", "", "", ""],
    answerIndex: 0,
    explanation: "",
  };
  const [form, setForm] = useState(empty);
  const [saving, setSaving] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await api<{ reward: { delta: number } }>("/api/problems", {
        method: "POST",
        body: JSON.stringify(form),
      });
      xp(res.reward.delta);
      toast("Problem added to your set! +10 XP 🧠");
      setForm(empty);
      onCreated();
    } catch (err: any) {
      toast(err.message, "error");
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal open={open} onClose={onClose} title="✏️ Add your own problem" wide>
      <form onSubmit={submit} className="space-y-4">
        <div className="grid gap-3 sm:grid-cols-[1fr_150px_120px]">
          <div>
            <label className="mb-1 block text-xs font-bold uppercase tracking-wider text-slate-400">Title</label>
            <input
              className="input"
              required
              placeholder="The slippery wedge"
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-bold uppercase tracking-wider text-slate-400">Topic</label>
            <select
              className="input"
              value={form.topicId}
              onChange={(e) => setForm({ ...form, topicId: e.target.value })}
            >
              {TOPICS.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.emoji} {t.title}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-1 block text-xs font-bold uppercase tracking-wider text-slate-400">Difficulty</label>
            <select
              className="input"
              value={form.difficulty}
              onChange={(e) => setForm({ ...form, difficulty: Number(e.target.value) })}
            >
              {[1, 2, 3, 4, 5].map((d) => (
                <option key={d} value={d}>
                  {"●".repeat(d)} {d}/5
                </option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <label className="mb-1 block text-xs font-bold uppercase tracking-wider text-slate-400">Problem statement</label>
          <textarea
            className="input min-h-24"
            required
            placeholder="A block of mass m sits on a frictionless wedge of angle θ…"
            value={form.statement}
            onChange={(e) => setForm({ ...form, statement: e.target.value })}
          />
        </div>

        <div>
          <label className="mb-1 block text-xs font-bold uppercase tracking-wider text-slate-400">
            Options — tap the letter that is the correct answer
          </label>
          <div className="space-y-2">
            {form.options.map((opt, i) => (
              <div key={i} className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setForm({ ...form, answerIndex: i })}
                  className={`grid h-9 w-9 shrink-0 place-items-center rounded-lg font-mono text-sm font-black transition-colors ${
                    form.answerIndex === i
                      ? "bg-teal-500/25 text-teal-300 ring-1 ring-teal-400/60"
                      : "bg-ink-800 text-slate-500 hover:bg-ink-700"
                  }`}
                  title="Mark as correct"
                >
                  {String.fromCharCode(65 + i)}
                </button>
                <input
                  className="input"
                  required
                  placeholder={`Option ${String.fromCharCode(65 + i)}`}
                  value={opt}
                  onChange={(e) => {
                    const options = [...form.options];
                    options[i] = e.target.value;
                    setForm({ ...form, options });
                  }}
                />
              </div>
            ))}
          </div>
          <div className="mt-1.5 flex items-center gap-2 text-xs text-slate-500">
            Correct: <DifficultyDots n={form.difficulty} /> answer {String.fromCharCode(65 + form.answerIndex)}
          </div>
        </div>

        <div>
          <label className="mb-1 block text-xs font-bold uppercase tracking-wider text-slate-400">
            Explanation (shown after answering)
          </label>
          <textarea
            className="input min-h-20"
            placeholder="Resolve forces along the incline: …"
            value={form.explanation}
            onChange={(e) => setForm({ ...form, explanation: e.target.value })}
          />
        </div>

        <button type="submit" disabled={saving} className="btn-primary w-full">
          {saving ? "Saving…" : "Add problem · +10 XP"}
        </button>
      </form>
    </Modal>
  );
}
