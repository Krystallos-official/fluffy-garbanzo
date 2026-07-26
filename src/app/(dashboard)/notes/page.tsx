"use client";

/**
 * Notes: a low-friction capture wall. Pinned notes float to the top, colors
 * keep the wall scannable, and every mutation is optimistic (instant UI,
 * rollback on failure).
 */

import { useCallback, useEffect, useState } from "react";
import { api } from "@/lib/client";
import { TOPICS } from "@/content/topics";
import { useToast } from "@/components/Toaster";
import { CardSkeleton, EmptyState, Modal } from "@/components/ui";

interface Note {
  id: number;
  topic_id: string;
  title: string;
  content: string;
  color: string;
  pinned: number;
  created_at: string;
  updated_at: string;
}

const COLOR_STYLES: Record<string, { border: string; glow: string; dot: string }> = {
  amber: { border: "border-amber-500/40", glow: "bg-amber-500/5", dot: "bg-amber-400" },
  sky: { border: "border-sky-500/40", glow: "bg-sky-500/5", dot: "bg-sky-400" },
  teal: { border: "border-teal-500/40", glow: "bg-teal-500/5", dot: "bg-teal-400" },
  rose: { border: "border-rose-500/40", glow: "bg-rose-500/5", dot: "bg-rose-400" },
  violet: { border: "border-violet-500/40", glow: "bg-violet-500/5", dot: "bg-violet-400" },
  lime: { border: "border-lime-neon/40", glow: "bg-lime-neon/5", dot: "bg-lime-neon" },
};

export default function NotesPage() {
  const { toast } = useToast();
  const [notes, setNotes] = useState<Note[] | null>(null);
  const [filter, setFilter] = useState("all");
  const [editor, setEditor] = useState<{ open: boolean; note: Note | null }>({ open: false, note: null });

  const load = useCallback(() => {
    api<{ notes: Note[] }>("/api/notes")
      .then((d) => setNotes(d.notes))
      .catch(() => setNotes([]));
  }, []);
  useEffect(load, [load]);

  /* optimistic pin toggle */
  const togglePin = async (note: Note) => {
    const backup = notes;
    const nextPinned = note.pinned ? 0 : 1;
    setNotes((ns) =>
      ns
        ? [...ns.map((n) => (n.id === note.id ? { ...n, pinned: nextPinned } : n))].sort(
            (a, b) => b.pinned - a.pinned || b.updated_at.localeCompare(a.updated_at)
          )
        : ns
    );
    try {
      await api(`/api/notes/${note.id}`, { method: "PATCH", body: JSON.stringify({ pinned: !!nextPinned }) });
    } catch (e: any) {
      setNotes(backup);
      toast(e.message, "error");
    }
  };

  /* optimistic delete */
  const del = async (note: Note) => {
    if (!confirm(`Delete "${note.title}"?`)) return;
    const backup = notes;
    setNotes((ns) => ns?.filter((n) => n.id !== note.id) || null);
    try {
      await api(`/api/notes/${note.id}`, { method: "DELETE" });
      toast("Note deleted 🗑", "info");
    } catch (e: any) {
      setNotes(backup);
      toast(e.message, "error");
    }
  };

  const visible = (notes || []).filter((n) => filter === "all" || n.topic_id === filter);

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-black tracking-tight sm:text-3xl">🗒️ Notes</h1>
          <p className="mt-1 max-w-xl text-sm text-slate-400">
            Capture the one sentence that made a concept click. Future-you, mid-exam, will worship past-you.
          </p>
        </div>
        <button onClick={() => setEditor({ open: true, note: null })} className="btn-primary">
          ➕ New note
        </button>
      </header>

      <div className="flex flex-wrap gap-2">
        <button
          onClick={() => setFilter("all")}
          className={`chip ${filter === "all" ? "bg-photon-600/30 text-photon-200 ring-1 ring-photon-400/60" : "bg-ink-800 text-slate-400 ring-1 ring-ink-600/60"}`}
        >
          🌀 All
        </button>
        {TOPICS.map((t) => (
          <button
            key={t.id}
            onClick={() => setFilter(t.id)}
            className={`chip ${filter === t.id ? "bg-photon-600/30 text-photon-200 ring-1 ring-photon-400/60" : "bg-ink-800 text-slate-400 ring-1 ring-ink-600/60"}`}
          >
            {t.emoji} {t.title}
          </button>
        ))}
      </div>

      {!notes ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {[...Array(4)].map((_, i) => (
            <CardSkeleton key={i} />
          ))}
        </div>
      ) : visible.length === 0 ? (
        <EmptyState
          emoji="🗒️"
          title={filter === "all" ? "No notes yet" : "No notes for this topic"}
          hint="Write it like you're texting a friend who missed the lesson. Short beats perfect."
          action={
            <button onClick={() => setEditor({ open: true, note: null })} className="btn-primary">
              ➕ Write your first note
            </button>
          }
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {visible.map((n) => {
            const style = COLOR_STYLES[n.color] || COLOR_STYLES.amber;
            const topic = TOPICS.find((t) => t.id === n.topic_id);
            return (
              <div key={n.id} className={`card group flex flex-col border ${style.border} ${style.glow} p-4`}>
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className={`h-2.5 w-2.5 rounded-full ${style.dot}`} />
                    <h3 className="font-bold text-slate-100">{n.title}</h3>
                  </div>
                  <button
                    onClick={() => togglePin(n)}
                    className={`rounded-lg p-1 text-sm transition-all ${n.pinned ? "text-amber-300" : "text-slate-600 opacity-0 hover:text-amber-300 group-hover:opacity-100"}`}
                    title={n.pinned ? "Unpin" : "Pin to top"}
                  >
                    📌
                  </button>
                </div>
                {n.content && <p className="mt-2.5 flex-1 whitespace-pre-line text-sm leading-relaxed text-slate-400">{n.content}</p>}
                <div className="mt-3 flex items-center justify-between border-t border-ink-700/50 pt-2.5 text-[11px] text-slate-600">
                  <span>{topic ? `${topic.emoji} ${topic.title}` : "🌀 General"} · {timeAgo(n.updated_at)}</span>
                  <span className="flex gap-1 opacity-0 transition-opacity group-hover:opacity-100">
                    <button onClick={() => setEditor({ open: true, note: n })} className="rounded p-1 hover:bg-ink-700 hover:text-slate-300" title="Edit">✏️</button>
                    <button onClick={() => del(n)} className="rounded p-1 hover:bg-rose-950/50 hover:text-rose-400" title="Delete">🗑</button>
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {editor.open && (
        <NoteEditor
          note={editor.note}
          onClose={() => setEditor({ open: false, note: null })}
          onSaved={() => {
            setEditor({ open: false, note: null });
            load();
          }}
        />
      )}
    </div>
  );
}

function NoteEditor({ note, onClose, onSaved }: { note: Note | null; onClose: () => void; onSaved: () => void }) {
  const { toast, xp } = useToast();
  const [form, setForm] = useState({
    title: note?.title || "",
    content: note?.content || "",
    topicId: note?.topic_id || "general",
    color: note?.color || "amber",
    pinned: !!note?.pinned,
  });
  const [saving, setSaving] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (note) {
        await api(`/api/notes/${note.id}`, { method: "PATCH", body: JSON.stringify(form) });
        toast("Note updated ✏️");
      } else {
        const res = await api<{ reward: { delta: number } }>("/api/notes", { method: "POST", body: JSON.stringify(form) });
        xp(res.reward.delta);
        toast("Note saved! +5 XP 🗒️");
      }
      onSaved();
    } catch (err: any) {
      toast(err.message, "error");
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal open onClose={onClose} title={note ? "✏️ Edit note" : "➕ New note"}>
      <form onSubmit={submit} className="space-y-4">
        <input
          className="input"
          required
          placeholder="Title — make it grep-able"
          value={form.title}
          onChange={(e) => setForm({ ...form, title: e.target.value })}
        />
        <textarea
          className="input min-h-32"
          placeholder="The one-liner that made it click…"
          value={form.content}
          onChange={(e) => setForm({ ...form, content: e.target.value })}
        />
        <div className="grid grid-cols-2 gap-3">
          <select className="input" value={form.topicId} onChange={(e) => setForm({ ...form, topicId: e.target.value })}>
            <option value="general">🌀 General</option>
            {TOPICS.map((t) => (
              <option key={t.id} value={t.id}>{t.emoji} {t.title}</option>
            ))}
          </select>
          <div className="flex items-center gap-1.5">
            {Object.keys(COLOR_STYLES).map((c) => (
              <button
                type="button"
                key={c}
                onClick={() => setForm({ ...form, color: c })}
                className={`h-7 w-7 rounded-full ${COLOR_STYLES[c].dot} transition-transform ${form.color === c ? "scale-110 ring-2 ring-white/60" : "opacity-50 hover:opacity-90"}`}
                title={c}
              />
            ))}
          </div>
        </div>
        <label className="flex cursor-pointer items-center gap-2 text-sm text-slate-400">
          <input
            type="checkbox"
            checked={form.pinned}
            onChange={(e) => setForm({ ...form, pinned: e.target.checked })}
            className="h-4 w-4 accent-photon-500"
          />
          📌 Pin to top
        </label>
        <button type="submit" disabled={saving} className="btn-primary w-full">
          {saving ? "Saving…" : note ? "Save changes" : "Save note · +5 XP"}
        </button>
      </form>
    </Modal>
  );
}

function timeAgo(iso: string): string {
  const s = (Date.now() - new Date(iso + "Z").getTime()) / 1000;
  if (s < 60) return "just now";
  if (s < 3600) return `${Math.floor(s / 60)}m ago`;
  if (s < 86400) return `${Math.floor(s / 3600)}h ago`;
  return `${Math.floor(s / 86400)}d ago`;
}
