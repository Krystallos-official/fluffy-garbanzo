"use client";

/**
 * Mock test centre: seeded papers + custom mocks (CRUD), best-score badges,
 * and the exam builder modal.
 */

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { api } from "@/lib/client";
import { PROBLEMS } from "@/content/problems";
import { TOPICS } from "@/content/topics";
import { useToast } from "@/components/Toaster";
import { CardSkeleton, EmptyState, Modal, Progress } from "@/components/ui";

interface Exam {
  id: number;
  title: string;
  description: string;
  duration_min: number;
  problem_ids: string[];
  owned: boolean;
  attempt: { best: number; tries: number; total: number } | null;
}

export default function MocksPage() {
  const { toast } = useToast();
  const [exams, setExams] = useState<Exam[] | null>(null);
  const [builderOpen, setBuilderOpen] = useState(false);

  const load = useCallback(() => {
    api<{ exams: Exam[] }>("/api/exams")
      .then((d) => setExams(d.exams))
      .catch(() => setExams([]));
  }, []);
  useEffect(load, [load]);

  const del = async (exam: Exam) => {
    if (!confirm(`Delete mock "${exam.title}"? Attempt history for it goes too.`)) return;
    const backup = exams;
    setExams((es) => es?.filter((e) => e.id !== exam.id) || null); // optimistic
    try {
      await api(`/api/exams/${exam.id}`, { method: "DELETE" });
      toast("Mock deleted 🗑", "info");
    } catch (e: any) {
      setExams(backup);
      toast(e.message, "error");
    }
  };

  const seeded = exams?.filter((e) => !e.owned) || [];
  const mine = exams?.filter((e) => e.owned) || [];

  return (
    <div className="space-y-8">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-black tracking-tight sm:text-3xl">📝 Mock Tests</h1>
          <p className="mt-1 max-w-xl text-sm text-slate-400">
            Exam conditions, minus the panic. One question per screen, a calm progress rail, a visible
            countdown you can hide, and a review that explains every miss.
          </p>
        </div>
        <button onClick={() => setBuilderOpen(true)} className="btn-ghost">
          🛠️ Build a custom mock
        </button>
      </header>

      {!exams ? (
        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {[...Array(3)].map((_, i) => (
            <CardSkeleton key={i} />
          ))}
        </div>
      ) : (
        <>
          <section>
            <h2 className="mb-3 text-sm font-bold uppercase tracking-wider text-slate-500">Official papers</h2>
            <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
              {seeded.map((e) => (
                <ExamCard key={e.id} exam={e} onDelete={del} />
              ))}
            </div>
          </section>

          <section>
            <h2 className="mb-3 text-sm font-bold uppercase tracking-wider text-slate-500">Your custom mocks</h2>
            {mine.length === 0 ? (
              <EmptyState
                emoji="🧰"
                title="No custom mocks yet"
                hint="Pick 3+ problems from the bank and Photon assembles a timed paper for you. Great for attacking your weak topics."
                action={
                  <button onClick={() => setBuilderOpen(true)} className="btn-primary">
                    🛠️ Build my first mock
                  </button>
                }
              />
            ) : (
              <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
                {mine.map((e) => (
                  <ExamCard key={e.id} exam={e} onDelete={del} />
                ))}
              </div>
            )}
          </section>
        </>
      )}

      <BuilderModal
        open={builderOpen}
        onClose={() => setBuilderOpen(false)}
        onCreated={() => {
          setBuilderOpen(false);
          load();
        }}
      />
    </div>
  );
}

function ExamCard({ exam, onDelete }: { exam: Exam; onDelete: (e: Exam) => void }) {
  const pct = exam.attempt ? (exam.attempt.best / exam.attempt.total) * 100 : null;
  return (
    <div className="card flex flex-col p-5">
      <div className="flex items-start justify-between gap-2">
        <h3 className="font-black text-slate-100">{exam.title}</h3>
        {exam.owned && (
          <button
            onClick={() => onDelete(exam)}
            className="rounded-lg p-1 text-slate-600 hover:bg-rose-950/50 hover:text-rose-400"
            title="Delete mock"
          >
            🗑
          </button>
        )}
      </div>
      <p className="mt-1.5 flex-1 text-sm text-slate-400">{exam.description}</p>
      <div className="mt-3 flex flex-wrap gap-1.5">
        <span className="chip bg-ink-800 text-slate-400 ring-1 ring-ink-600/60">⏱ {exam.duration_min} min</span>
        <span className="chip bg-ink-800 text-slate-400 ring-1 ring-ink-600/60">{exam.problem_ids.length} problems</span>
        {exam.attempt && (
          <span className="chip bg-ink-800 text-slate-400 ring-1 ring-ink-600/60">
            {exam.attempt.tries} attempt{exam.attempt.tries > 1 ? "s" : ""}
          </span>
        )}
      </div>
      {pct !== null && (
        <div className="mt-3">
          <div className="mb-1 flex justify-between text-xs">
            <span className="font-bold text-slate-400">Best score</span>
            <span className={`font-black ${pct >= 70 ? "text-teal-300" : pct >= 40 ? "text-amber-300" : "text-rose-300"}`}>
              {exam.attempt!.best}/{exam.attempt!.total}
            </span>
          </div>
          <Progress pct={pct} barClass={pct >= 70 ? "bg-teal-400" : pct >= 40 ? "bg-amber-400" : "bg-rose-400"} />
        </div>
      )}
      <Link href={`/mocks/${exam.id}`} className="btn-primary mt-4 w-full">
        {exam.attempt ? "Attempt again →" : "Start mock →"}
      </Link>
    </div>
  );
}

/* ------------------------------- builder -------------------------------- */

function BuilderModal({ open, onClose, onCreated }: { open: boolean; onClose: () => void; onCreated: () => void }) {
  const { toast, xp } = useToast();
  const [title, setTitle] = useState("");
  const [duration, setDuration] = useState(20);
  const [selected, setSelected] = useState<string[]>([]);
  const [topicFilter, setTopicFilter] = useState("all");
  const [saving, setSaving] = useState(false);

  const pool = PROBLEMS.filter((p) => topicFilter === "all" || p.topicId === topicFilter);
  const toggle = (id: string) =>
    setSelected((s) => (s.includes(id) ? s.filter((x) => x !== id) : [...s, id]));

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await api<{ reward: { delta: number } }>("/api/exams", {
        method: "POST",
        body: JSON.stringify({ title, durationMin: duration, problemIds: selected }),
      });
      xp(res.reward.delta);
      toast("Mock built! +15 XP 🛠️");
      setTitle("");
      setSelected([]);
      onCreated();
    } catch (err: any) {
      toast(err.message, "error");
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal open={open} onClose={onClose} title="🛠️ Build a custom mock" wide>
      <form onSubmit={submit} className="space-y-4">
        <div className="grid gap-3 sm:grid-cols-[1fr_140px]">
          <div>
            <label className="mb-1 block text-xs font-bold uppercase tracking-wider text-slate-400">Title</label>
            <input
              className="input"
              required
              placeholder="EM weak-spot attack"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-bold uppercase tracking-wider text-slate-400">Minutes</label>
            <input
              className="input"
              type="number"
              min={5}
              max={180}
              value={duration}
              onChange={(e) => setDuration(Number(e.target.value))}
            />
          </div>
        </div>

        <div>
          <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
            <label className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Pick problems · <span className="text-lime-neon">{selected.length} selected</span> (min 3)
            </label>
            <select className="input w-44 py-1.5 text-xs" value={topicFilter} onChange={(e) => setTopicFilter(e.target.value)}>
              <option value="all">All topics</option>
              {TOPICS.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.emoji} {t.title}
                </option>
              ))}
            </select>
          </div>
          <div className="max-h-64 space-y-1.5 overflow-y-auto pr-1">
            {pool.map((p) => (
              <button
                type="button"
                key={p.id}
                onClick={() => toggle(p.id)}
                className={`flex w-full items-center gap-3 rounded-xl border px-3 py-2.5 text-left text-sm transition-colors ${
                  selected.includes(p.id)
                    ? "border-photon-400/60 bg-photon-600/20 text-slate-100"
                    : "border-ink-600/60 bg-ink-850 text-slate-400 hover:bg-ink-800"
                }`}
              >
                <span
                  className={`grid h-5 w-5 shrink-0 place-items-center rounded-md border text-[10px] font-black ${
                    selected.includes(p.id) ? "border-photon-400 bg-photon-500 text-white" : "border-ink-500"
                  }`}
                >
                  {selected.includes(p.id) ? "✓" : ""}
                </span>
                <span className="min-w-0 flex-1 truncate font-semibold">{p.title}</span>
                <span className="shrink-0 font-mono text-[10px] text-slate-600">{"●".repeat(p.difficulty)}</span>
              </button>
            ))}
          </div>
        </div>

        <button type="submit" disabled={saving || selected.length < 3} className="btn-primary w-full">
          {saving ? "Building…" : `Create mock (${selected.length} problems) · +15 XP`}
        </button>
      </form>
    </Modal>
  );
}
