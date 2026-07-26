"use client";

/**
 * Animation lab: every manim-style scene in one place. The pitch to an ADHD
 * brain lives in the UI copy — you can rewind the exact second you zoned out.
 */

import ManimPlayer from "@/components/ManimPlayer";
import { allScenes } from "@/manim/engine";
import "@/manim/scenes";

export default function AnimationsPage() {
  const scenes = allScenes();

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-2xl font-black tracking-tight sm:text-3xl">🎬 Animation Lab</h1>
        <p className="mt-1 max-w-2xl text-sm text-slate-400">
          Manim-style scenes for the concepts that refuse to be imagined. Not videos —{" "}
          <span className="font-semibold text-slate-300">live simulations you control</span>: pause on any
          frame, scrub 3 seconds back when your attention drifts (it will — that's fine), or 2× it when
          you're locked in.
        </p>
      </header>

      <div className="grid gap-6 xl:grid-cols-2">
        {scenes.map((s) => (
          <div key={s.id} className="space-y-2">
            <ManimPlayer sceneId={s.id} />
            <div className="flex flex-wrap gap-1.5 px-1">
              {s.tags.map((tag) => (
                <span key={tag} className="chip bg-ink-800 text-slate-500 ring-1 ring-ink-600/60">
                  #{tag}
                </span>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
