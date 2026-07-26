"use client";

/**
 * Flashcards with SM-2 spaced repetition. Review mode shows one card at a
 * time (flip → grade), and grading pushes the card into the future — or back
 * to today if you forgot it. Full CRUD on your own cards.
 */

import { useCallback, useEffect, useState } from "react";
import { api } from "@/lib/client";
import { TOPICS } from "@/content/topics";
import { useToast } from "@/components/Toaster";
import { CardSkeleton, EmptyState, Modal } from "@/components/ui";

interface CardT {
  id: number;
  topic_id: string;
  front: string;
  back: string;
  ease: number;
  interval_days: number;
  due_at: string;
  reviews: number;
}

export default function FlashcardsPage() {
  const { toast, xp } = useToast();
  const [cards, setCards] = useState<CardT[] | null>(null);
  const [reviewing, setReviewing] = useState(false);
  const [createOpen, setCreateOpen] = useState(false);
  const [editCard, setEditCard] = useState<CardT | null>(null);

  const load = useCallback(() => {
    api<{ cards: CardT[]; dueCount: number }>("/api/flashcards")
      .then((d) => setCards(d.cards))
      .catch(() => setCards([]));
  }, []);
  useEffect(load, [load]);

  const due = (cards || []).filter((c) => new Date(c.due_at + "Z").getTime() <= Date.now());

  const grade = async (card: CardT, g: 0 | 1 | 2 | 3) => {
    try {
      const res = await api<{ reward: { delta: number } }>("/api/flashcards/review", {
        method: "POST",
        body: JSON.stringify({ cardId: card.id, grade: g }),
      });
      xp(res.reward.delta);
      load();
    } catch (e: any) {
      toast(e.message, "error");
    }
  };

  const del = async (card: CardT) => {
    if (!confirm(`Delete card "${card.front}"?`)) return;
    const backup = cards;
    setCards((cs) => cs?.filter((c) => c.id !== card.id) || null); // optimistic
    try {
      await api(`/api/flashcards/${card.id}`, { method: "DELETE" });
      toast("Card deleted 🗑", "info");
    } catch (e: any) {
      setCards(backup);
      toast(e.message, "error");
    }
  };

  if (reviewing && cards) {
    return (
      <ReviewSession
        queue={due.length > 0 ? due : cards.slice(0, 10)}
        onGrade={grade}
        onExit={() => {
          setReviewing(false);
          load();
        }}
      />
    );
  }

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-black tracking-tight sm:text-3xl">🃏 Flashcards</h1>
          <p className="mt-1 max-w-xl text-sm text-slate-400">
            Spaced repetition: cards you know drift weeks into the future; cards you forget come back
            today. Formula deck pre-loaded — 2 minutes a day keeps the equations sticky.
          </p>
        </div>
        <div className="flex gap-2">
          <button onClick={() => setCreateOpen(true)} className="btn-ghost">➕ New card</button>
          <button
            onClick={() => setReviewing(true)}
            disabled={!cards || cards.length === 0}
            className="btn-primary"
          >
            🧠 Review {due.length > 0 ? `(${due.length} due)` : "(free round)"}
          </button>
        </div>
      </header>

      {due.length > 0 && (
        <div className="card flex items-center justify-between gap-3 border-lime-neon/30 p-4">
          <div className="flex items-center gap-3">
            <span className="text-2xl">🔔</span>
            <div>
              <div className="text-sm font-black text-lime-neon">{due.length} cards are due right now</div>
              <div className="text-xs text-slate-500">A 90-second review keeps the streak honest.</div>
            </div>
          </div>
          <button onClick={() => setReviewing(true)} className="btn-lime shrink-0">Review now</button>
        </div>
      )}

      {!cards ? (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {[...Array(6)].map((_, i) => (
            <CardSkeleton key={i} />
          ))}
        </div>
      ) : cards.length === 0 ? (
        <EmptyState
          emoji="🃏"
          title="Your deck is empty"
          hint="Add cards for the formulas that keep slipping. Short front, punchy back."
          action={<button onClick={() => setCreateOpen(true)} className="btn-primary">➕ Create first card</button>}
        />
      ) : (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {cards.map((c) => {
            const topic = TOPICS.find((t) => t.id === c.topic_id);
            const isDue = new Date(c.due_at + "Z").getTime() <= Date.now();
            return (
              <div key={c.id} className="card group p-4">
                <div className="flex items-start justify-between gap-2">
                  <span className="chip bg-ink-800 text-slate-400 ring-1 ring-ink-600/60">
                    {topic ? `${topic.emoji} ${topic.title}` : "🌀 General"}
                  </span>
                  {isDue && <span className="chip bg-lime-neon/15 text-lime-neon ring-1 ring-lime-neon/30">due</span>}
                </div>
                <div className="mt-2.5 text-sm font-bold text-slate-100">{c.front}</div>
                <div className="mt-1 line-clamp-2 font-mono text-xs text-slate-500">{c.back}</div>
                <div className="mt-3 flex items-center justify-between text-[11px] text-slate-600">
                  <span>
                    {c.reviews} reviews · {c.interval_days < 1 ? "learning" : `${Math.round(c.interval_days)}d interval`}
                  </span>
                  <span className="flex gap-1 opacity-0 transition-opacity group-hover:opacity-100">
                    <button onClick={() => setEditCard(c)} className="rounded p-1 hover:bg-ink-700 hover:text-slate-300" title="Edit">✏️</button>
                    <button onClick={() => del(c)} className="rounded p-1 hover:bg-rose-950/50 hover:text-rose-400" title="Delete">🗑</button>
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <CardModal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        onSaved={() => {
          setCreateOpen(false);
          load();
        }}
      />
      {editCard && (
        <CardModal
          open={!!editCard}
          card={editCard}
          onClose={() => setEditCard(null)}
          onSaved={() => {
            setEditCard(null);
            load();
          }}
        />
      )}
    </div>
  );
}

/* ----------------------------- review session ---------------------------- */

function ReviewSession({ queue, onGrade, onExit }: { queue: CardT[]; onGrade: (c: CardT, g: 0 | 1 | 2 | 3) => Promise<void>; onExit: () => void }) {
  const [idx, setIdx] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [busy, setBusy] = useState(false);
  const card = queue[idx];

  const grade = async (g: 0 | 1 | 2 | 3) => {
    setBusy(true);
    await onGrade(card, g);
    setBusy(false);
    setFlipped(false);
    if (idx + 1 >= queue.length) onExit();
    else setIdx((i) => i + 1);
  };

  return (
    <div className="mx-auto max-w-xl space-y-5">
      <div className="flex items-center justify-between">
        <button onClick={onExit} className="text-xs font-bold text-slate-500 hover:text-slate-300">← Exit review</button>
        <span className="font-mono text-xs text-slate-500">{idx + 1} / {queue.length}</span>
      </div>

      <div className="h-1.5 overflow-hidden rounded-full bg-ink-800">
        <div className="h-full rounded-full bg-gradient-to-r from-photon-500 to-lime-neon transition-all duration-500" style={{ width: `${(idx / queue.length) * 100}%` }} />
      </div>

      {/* the card */}
      <button
        onClick={() => setFlipped((f) => !f)}
        className="card block min-h-56 w-full p-8 text-center transition-transform hover:-translate-y-0.5"
      >
        {!flipped ? (
          <>
            <div className="text-xs font-bold uppercase tracking-widest text-photon-300">Recall this</div>
            <div className="mt-4 text-xl font-black text-slate-50">{card.front}</div>
            <div className="mt-6 text-xs text-slate-500">tap to flip 👆</div>
          </>
        ) : (
          <>
            <div className="text-xs font-bold uppercase tracking-widest text-lime-neon">Answer</div>
            <div className="mt-4 whitespace-pre-line font-mono text-lg font-bold text-lime-neon">{card.back}</div>
          </>
        )}
      </button>

      {flipped ? (
        <div className="grid grid-cols-4 gap-2">
          <GradeBtn onClick={() => grade(0)} disabled={busy} className="border-rose-500/40 bg-rose-950/40 text-rose-200" label="Forgot" sub="again today" />
          <GradeBtn onClick={() => grade(1)} disabled={busy} className="border-amber-500/40 bg-amber-950/40 text-amber-200" label="Hard" sub="soon" />
          <GradeBtn onClick={() => grade(2)} disabled={busy} className="border-teal-500/40 bg-teal-950/40 text-teal-200" label="Good" sub="later" />
          <GradeBtn onClick={() => grade(3)} disabled={busy} className="border-photon-500/40 bg-photon-950/40 text-photon-200" label="Easy" sub="far later" />
        </div>
      ) : (
        <button onClick={() => setFlipped(true)} className="btn-primary w-full py-3.5">
          🔄 Flip card
        </button>
      )}
    </div>
  );
}

function GradeBtn({ onClick, disabled, className, label, sub }: { onClick: () => void; disabled: boolean; className: string; label: string; sub: string }) {
  return (
    <button onClick={onClick} disabled={disabled} className={`rounded-xl border px-2 py-3 text-center transition-transform active:scale-95 ${className}`}>
      <div className="text-sm font-black">{label}</div>
      <div className="text-[10px] opacity-70">{sub}</div>
    </button>
  );
}

/* ------------------------------- card modal ------------------------------ */

function CardModal({ open, card, onClose, onSaved }: { open: boolean; card?: CardT; onClose: () => void; onSaved: () => void }) {
  const { toast } = useToast();
  const [front, setFront] = useState(card?.front || "");
  const [back, setBack] = useState(card?.back || "");
  const [topicId, setTopicId] = useState(card?.topic_id || "general");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setFront(card?.front || "");
    setBack(card?.back || "");
    setTopicId(card?.topic_id || "general");
  }, [card, open]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (card) {
        await api(`/api/flashcards/${card.id}`, { method: "PATCH", body: JSON.stringify({ front, back }) });
        toast("Card updated ✏️");
      } else {
        await api("/api/flashcards", { method: "POST", body: JSON.stringify({ front, back, topicId }) });
        toast("Card added to your deck 🃏");
      }
      onSaved();
    } catch (err: any) {
      toast(err.message, "error");
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal open={open} onClose={onClose} title={card ? "✏️ Edit card" : "➕ New flashcard"}>
      <form onSubmit={submit} className="space-y-4">
        {!card && (
          <div>
            <label className="mb-1 block text-xs font-bold uppercase tracking-wider text-slate-400">Topic</label>
            <select className="input" value={topicId} onChange={(e) => setTopicId(e.target.value)}>
              <option value="general">🌀 General</option>
              {TOPICS.map((t) => (
                <option key={t.id} value={t.id}>{t.emoji} {t.title}</option>
              ))}
            </select>
          </div>
        )}
        <div>
          <label className="mb-1 block text-xs font-bold uppercase tracking-wider text-slate-400">Front (cue)</label>
          <input className="input" required placeholder="Carnot efficiency" value={front} onChange={(e) => setFront(e.target.value)} />
        </div>
        <div>
          <label className="mb-1 block text-xs font-bold uppercase tracking-wider text-slate-400">Back (answer)</label>
          <textarea className="input min-h-20 font-mono" required placeholder="η = 1 − T_C/T_H (kelvin!)" value={back} onChange={(e) => setBack(e.target.value)} />
        </div>
        <button type="submit" disabled={saving} className="btn-primary w-full">
          {saving ? "Saving…" : card ? "Save changes" : "Add card"}
        </button>
      </form>
    </Modal>
  );
}
