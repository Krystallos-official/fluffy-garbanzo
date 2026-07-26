import Link from "next/link";
import { getSessionUser } from "@/lib/auth";
import { redirect } from "next/navigation";

export default async function LandingPage() {
  const user = await getSessionUser();
  if (user) redirect("/dashboard");

  return (
    <main className="relative min-h-screen overflow-hidden">
      {/* aurora backdrop */}
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute -top-40 left-1/2 h-[480px] w-[820px] -translate-x-1/2 rounded-full bg-photon-700/25 blur-3xl" />
        <div className="absolute top-1/3 -left-40 h-96 w-96 rounded-full bg-teal-500/10 blur-3xl" />
        <div className="absolute bottom-0 right-0 h-96 w-96 rounded-full bg-violet-600/10 blur-3xl" />
      </div>

      <div className="relative mx-auto max-w-5xl px-6 pt-8">
        <nav className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-lg font-black tracking-tight">
            <span className="grid h-9 w-9 place-items-center rounded-xl bg-gradient-to-br from-photon-500 to-photon-800 text-base shadow-lg shadow-photon-900/50">
              ⚛️
            </span>
            Photon
          </div>
          <div className="flex items-center gap-3">
            <Link href="/login" className="btn-ghost">
              Log in
            </Link>
            <Link href="/register" className="btn-primary">
              Start free
            </Link>
          </div>
        </nav>

        <section className="mt-24 text-center">
          <div className="chip mx-auto bg-lime-neon/10 text-lime-neon ring-1 ring-lime-neon/30">
            ⚡ Built for ADHD brains · every second designed in
          </div>
          <h1 className="mx-auto mt-6 max-w-3xl text-5xl font-black leading-[1.05] tracking-tight md:text-6xl">
            Physics Olympiad prep that{" "}
            <span className="bg-gradient-to-r from-photon-300 via-teal-300 to-lime-neon bg-clip-text text-transparent">
              works with your brain
            </span>
            , not against it
          </h1>
          <p className="mx-auto mt-6 max-w-2xl text-lg text-slate-400">
            Whole olympiad theory in 2–4 minute micro-lessons. PYQ-style problems with instant
            feedback. Manim-style animations you can scrub. XP, streaks, leaderboards and mock
            tests that keep the dopamine honest.
          </p>
          <div className="mt-10 flex items-center justify-center gap-4">
            <Link href="/register" className="btn-lime px-7 py-3.5 text-base">
              🚀 Start your first 3-minute lesson
            </Link>
            <Link href="/login" className="btn-ghost px-6 py-3.5 text-base">
              I have an account
            </Link>
          </div>
          <p className="mt-4 text-xs text-slate-500">
            No credit card. No 40-minute lectures. Ever.
          </p>
        </section>

        <section className="mt-24 grid gap-4 pb-24 sm:grid-cols-2 lg:grid-cols-3">
          {[
            {
              e: "🧠",
              t: "Micro-lessons, 2–4 min",
              d: "One idea per card. Hook first, formula in a box, brain-trap warnings. Finish one before your focus blinks.",
            },
            {
              e: "🎯",
              t: "Instant-feedback PYQs",
              d: "Answer, get a hint or a full solution in one tap. The loop is seconds, not days — the way ADHD learns best.",
            },
            {
              e: "🎬",
              t: "Scrub-able animations",
              d: "Manim-style scenes for projectile motion, beats, double slit, RC circuits, Kepler and more. Zoned out? Drag back 3 seconds.",
            },
            {
              e: "🏆",
              t: "XP, levels & leaderboards",
              d: "Every lesson, problem, flashcard and focus sprint pays XP. Climb from Curious Quark to Medal Machine.",
            },
            {
              e: "📝",
              t: "ADHD-tuned mock tests",
              d: "Timed papers on one clean screen. One question at a time, a progress rail, and a review that explains every miss.",
            },
            {
              e: "⏱️",
              t: "Built-in focus sprints",
              d: "A Pomodoro timer wired into your XP. 25 minutes of focus = 25 XP, straight into your streak.",
            },
          ].map((f) => (
            <div key={f.t} className="card p-6 transition-transform hover:-translate-y-0.5">
              <div className="text-3xl">{f.e}</div>
              <h3 className="mt-3 font-bold text-slate-100">{f.t}</h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-400">{f.d}</p>
            </div>
          ))}
        </section>
      </div>
    </main>
  );
}
