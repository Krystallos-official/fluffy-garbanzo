"use client";

/**
 * Topic page: lesson rail on the left, the lesson itself as a focused
 * card-by-card flow. Check questions give instant feedback, and completing
 * a lesson fires the XP + confetti loop.
 */

import Link from "next/link";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import { Suspense, useCallback, useEffect, useState } from "react";
import { api } from "@/lib/client";
import { TOPICS, getTopic } from "@/content/topics";
import type { Lesson } from "@/content/types";
import ManimPlayer from "@/components/ManimPlayer";
import { useToast } from "@/components/Toaster";
import { CardSkeleton, Progress } from "@/components/ui";

export default function TopicPageWrapper() {
  return (
    <Suspense fallback={<div className="space-y-4">{[...Array(3)].map((_, i) => <CardSkeleton key={i} />)}</div>}>
      <TopicPage />
    </Suspense>
  );
}

function TopicPage() {
  const params = useParams<{ topicId: string }>();
  const search = useSearchParams();
  const router = useRouter();
  const { toast, xp } = useToast();

  const topic = getTopic(params.topicId);
  const [progress, setProgress] = useState<Record<string, boolean> | null>(null);
  const [lessonId, setLessonId] = useState<string | null>(search.get("lesson"));
  const [saving, setSaving] = useState(false);

  const reload = useCallback(() => {
    api<{ progress: Record<string, boolean> }>("/api/learn")
      .then((d) => setProgress(d.progress))
      .catch(() => setProgress({}));
  }, []);

  useEffect(reload, [reload]);

  if (!topic) {
    return (
      <div className="card p-10 text-center">
        <div className="text-4xl">🤔</div>
        <h2 className="mt-3 text-lg font-bold">Topic not found</h2>
        <Link href="/learn" className="btn-ghost mt-4">← Back to Learn</Link>
      </div>
    );
  }

  const activeLesson: Lesson | undefined =
    topic.lessons.find((l) => l.id === lessonId) || topic.lessons[0];
  const done = (id: string) => !!progress?.[id];

  const completeLesson = async (lesson: Lesson) => {
    setSaving(true);
    try {
      const res = await api<{ firstTime: boolean; reward: { delta: number; leveledUp: boolean; level: number } | null }>(
        "/api/learn",
        { method: "POST", body: JSON.stringify({ lessonId: lesson.id }) }
      );
      reload();
      if (res.firstTime && res.reward) {
        xp(res.reward.delta);
        toast(`Lesson complete: +${res.reward.delta} XP 🎉`);
        if (res.reward.leveledUp) {
          setTimeout(() => toast(`🆙 LEVEL UP! You're now level ${res.reward!.level}!`, "xp"), 700);
        }
      } else {
        toast("Already in the books ✅", "info");
      }
      // auto-advance to next undone lesson (keep momentum)
      const idx = topic.lessons.findIndex((l) => l.id === lesson.id);
      const next = topic.lessons[idx + 1];
      if (next && !done(next.id)) {
        setLessonId(next.id);
        router.replace(`/learn/${topic.id}?lesson=${next.id}`);
      }
    } catch (e: any) {
      toast(e.message, "error");
    } finally {
      setSaving(false);
    }
  };

  const select = (id: string) => {
    setLessonId(id);
    router.replace(`/learn/${topic.id}?lesson=${id}`);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <Link href="/learn" className="text-xs font-bold text-slate-500 hover:text-slate-300">← All topics</Link>
          <h1 className="mt-1 flex items-center gap-3 text-2xl font-black tracking-tight sm:text-3xl">
            <span className={`grid h-11 w-11 place-items-center rounded-2xl bg-gradient-to-br ${topic.color} text-xl shadow-lg`}>
              {topic.emoji}
            </span>
            {topic.title}
          </h1>
        </div>
        <div className="w-40">
          <div className="mb-1 text-right font-mono text-xs text-slate-500">
            {topic.lessons.filter((l) => done(l.id)).length}/{topic.lessons.length} done
          </div>
          <Progress
            pct={(topic.lessons.filter((l) => done(l.id)).length / topic.lessons.length) * 100}
            barClass={`bg-gradient-to-r ${topic.color}`}
          />
        </div>
      </header>

      <div className="grid gap-6 lg:grid-cols-[240px_1fr]">
        {/* lesson rail */}
        <aside className="lg:sticky lg:top-8 lg:self-start">
          <div className="card p-3">
            <div className="px-2 pb-2 text-xs font-bold uppercase tracking-wider text-slate-500">Lessons</div>
            <nav className="space-y-1">
              {topic.lessons.map((l, i) => (
                <button
                  key={l.id}
                  onClick={() => select(l.id)}
                  className={`flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-left text-sm font-semibold transition-colors ${
                    activeLesson.id === l.id
                      ? "bg-photon-600/20 text-photon-200 ring-1 ring-photon-500/40"
                      : "text-slate-400 hover:bg-ink-800 hover:text-slate-200"
                  }`}
                >
                  <span
                    className={`grid h-6 w-6 shrink-0 place-items-center rounded-full text-[11px] font-black ${
                      done(l.id)
                        ? "bg-teal-500/20 text-teal-300"
                        : activeLesson.id === l.id
                          ? "bg-photon-600 text-white"
                          : "bg-ink-800 text-slate-500"
                    }`}
                  >
                    {done(l.id) ? "✓" : i + 1}
                  </span>
                  <span className="min-w-0 flex-1 truncate">{l.title}</span>
                  <span className="shrink-0 font-mono text-[10px] text-slate-600">{l.minutes}m</span>
                </button>
              ))}
            </nav>
          </div>
        </aside>

        {/* lesson body */}
        <LessonView
          key={activeLesson.id}
          lesson={activeLesson}
          completed={done(activeLesson.id)}
          onComplete={() => completeLesson(activeLesson)}
          saving={saving}
        />
      </div>
    </div>
  );
}

/* ------------------------------ lesson view ------------------------------ */

function LessonView({
  lesson,
  completed,
  onComplete,
  saving,
}: {
  lesson: Lesson;
  completed: boolean;
  onComplete: () => void;
  saving: boolean;
}) {
  return (
    <article className="space-y-5">
      {/* hook */}
      <div className="card border-l-4 border-l-lime-neon p-5">
        <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-lime-neon">
          ⚡ {lesson.minutes}-minute lesson {completed && "· ✅ done"}
        </div>
        <h2 className="mt-2 text-xl font-black text-slate-50">{lesson.title}</h2>
        <p className="mt-1.5 text-[15px] italic text-slate-400">“{lesson.hook}”</p>
      </div>

      {/* animation if the lesson has one */}
      {lesson.sceneId && <ManimPlayer sceneId={lesson.sceneId} />}

      {/* idea cards */}
      {lesson.cards.map((c, i) => (
        <div key={i} className="card p-5">
          <div className="flex items-center gap-2">
            <span className="chip bg-photon-600/20 text-photon-300 ring-1 ring-photon-500/30">Idea {i + 1}</span>
            <h3 className="font-bold text-slate-100">{c.heading}</h3>
          </div>
          <p className="prose-lite mt-2.5">{c.body}</p>
          {c.formula && (
            <div className="mt-3 overflow-x-auto rounded-xl border border-photon-500/30 bg-photon-950/40 px-4 py-3 font-mono text-[15px] font-semibold text-photon-100">
              {c.formula}
            </div>
          )}
          {c.tip && (
            <div className="mt-3 rounded-xl border border-amber-500/30 bg-amber-950/30 px-4 py-2.5 text-sm text-amber-200">
              📌 <span className="font-bold">Remember:</span> {c.tip}
            </div>
          )}
        </div>
      ))}

      {/* brain traps */}
      {lesson.pitfalls.length > 0 && (
        <div className="card border-rose-500/20 p-5">
          <h3 className="font-bold text-rose-300">🪤 Brain traps (where marks die)</h3>
          <ul className="mt-2 space-y-1.5">
            {lesson.pitfalls.map((p, i) => (
              <li key={i} className="flex gap-2 text-sm text-slate-400">
                <span className="text-rose-400">✗</span> {p}
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* instant-feedback checks */}
      <CheckZone lesson={lesson} />

      {/* complete */}
      <div className="card flex flex-col items-center gap-3 p-6 text-center">
        <div className="text-3xl">{completed ? "🏅" : "🎯"}</div>
        <div>
          <div className="font-black text-slate-100">
            {completed ? "Lesson banked — +25 XP is yours" : "Lock it in for +25 XP"}
          </div>
          <div className="mt-1 text-sm text-slate-500">
            {completed ? "Re-read anytime. The XP stays either way." : "One tap. No essay. No guilt."}
          </div>
        </div>
        <button onClick={onComplete} disabled={saving} className="btn-lime px-8">
          {saving ? "Saving…" : completed ? "✅ Completed" : "Mark complete · +25 XP"}
        </button>
      </div>
    </article>
  );
}

function CheckZone({ lesson }: { lesson: Lesson }) {
  const [picked, setPicked] = useState<Record<number, number>>({});

  return (
    <div className="card p-5">
      <h3 className="font-bold text-slate-100">🧪 Quick checks — prove it to yourself</h3>
      <p className="mt-1 text-xs text-slate-500">Instant feedback. Wrong answers are data, not drama.</p>
      <div className="mt-4 space-y-5">
        {lesson.checks.map((q, qi) => {
          const chosen = picked[qi];
          const answered = chosen !== undefined;
          return (
            <div key={qi}>
              <div className="text-sm font-semibold text-slate-200">
                {qi + 1}. {q.q}
              </div>
              <div className="mt-2 grid gap-1.5 sm:grid-cols-2">
                {q.options.map((opt, oi) => {
                  let cls =
                    "rounded-lg border px-3 py-2 text-left text-sm transition-colors ";
                  if (!answered)
                    cls += "border-ink-600/70 bg-ink-850 text-slate-300 hover:border-photon-500/50 hover:bg-ink-800";
                  else if (oi === q.answer) cls += "border-teal-500/60 bg-teal-950/40 text-teal-200";
                  else if (oi === chosen) cls += "border-rose-500/60 bg-rose-950/40 text-rose-200";
                  else cls += "border-ink-700 bg-ink-900 text-slate-600 opacity-60";
                  return (
                    <button
                      key={oi}
                      disabled={answered}
                      onClick={() => setPicked((p) => ({ ...p, [qi]: oi }))}
                      className={cls}
                    >
                      {opt}
                    </button>
                  );
                })}
              </div>
              {answered && (
                <div
                  className={`animate-slide-up mt-2 rounded-lg px-3 py-2 text-sm ${
                    chosen === q.answer
                      ? "bg-teal-950/40 text-teal-200"
                      : "bg-amber-950/30 text-amber-200"
                  }`}
                >
                  {chosen === q.answer ? "✅ Nailed it. " : "🔁 Not quite — "}
                  {q.why}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
