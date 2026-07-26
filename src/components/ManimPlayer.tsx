"use client";

/**
 * Player for manim-style scenes. Key ADHD features:
 *  - scrub anywhere (the scene is a pure function of t — no video seeking)
 *  - 0.5×/1×/2× speed
 *  - big pause; the frame freezes perfectly so you can stare at it
 */

import { useEffect, useRef, useState } from "react";
import { getScene } from "@/manim/engine";
import "@/manim/scenes"; // register all scenes

export default function ManimPlayer({ sceneId, compact = false }: { sceneId: string; compact?: boolean }) {
  const scene = getScene(sceneId);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [playing, setPlaying] = useState(true);
  const [speed, setSpeed] = useState(1);
  const [t, setT] = useState(0);
  const rafRef = useRef<number>(0);
  const lastRef = useRef<number>(0);
  const tRef = useRef(0);

  // draw frame for current t
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !scene) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const rect = canvas.getBoundingClientRect();
    if (canvas.width !== rect.width * dpr) {
      canvas.width = rect.width * dpr;
      canvas.height = rect.height * dpr;
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, rect.width, rect.height);
    // subtle grid backdrop
    ctx.strokeStyle = "rgba(42,56,112,0.18)";
    ctx.lineWidth = 1;
    for (let x = 0; x < rect.width; x += 36) {
      ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, rect.height); ctx.stroke();
    }
    for (let y = 0; y < rect.height; y += 36) {
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(rect.width, y); ctx.stroke();
    }
    scene.run({ t: tRef.current, w: rect.width, h: rect.height, ctx });
  }, [t, scene]);

  // animation loop
  useEffect(() => {
    if (!playing || !scene) return;
    lastRef.current = performance.now();
    const tick = (now: number) => {
      const dt = ((now - lastRef.current) / 1000) * speed;
      lastRef.current = now;
      tRef.current += dt;
      if (tRef.current >= scene.duration) tRef.current = 0; // loop — repetition is a feature here
      setT(tRef.current);
      rafRef.current = requestAnimationFrame(tick);
    };
    rafRef.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafRef.current);
  }, [playing, speed, scene]);

  if (!scene) return null;

  const scrub = (v: number) => {
    tRef.current = v;
    setT(v);
  };

  return (
    <div className="overflow-hidden rounded-2xl border border-ink-700/70 bg-ink-900">
      <div className="flex items-center justify-between gap-2 border-b border-ink-700/60 px-4 py-2.5">
        <div className="min-w-0">
          <div className="truncate text-sm font-bold text-slate-100">🎬 {scene.title}</div>
          {!compact && <div className="truncate text-xs text-slate-500">{scene.caption}</div>}
        </div>
        <div className="flex shrink-0 items-center gap-1.5">
          {[0.5, 1, 2].map((s) => (
            <button
              key={s}
              onClick={() => setSpeed(s)}
              className={`rounded-lg px-2 py-1 text-xs font-bold transition-colors ${
                speed === s ? "bg-photon-600/40 text-photon-200 ring-1 ring-photon-500/50" : "text-slate-500 hover:bg-ink-800"
              }`}
            >
              {s}×
            </button>
          ))}
        </div>
      </div>

      <canvas ref={canvasRef} className={`block w-full ${compact ? "h-52" : "h-72 sm:h-80"}`} />

      <div className="flex items-center gap-3 px-4 py-3">
        <button
          onClick={() => setPlaying((p) => !p)}
          className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-photon-600 text-sm text-white shadow-lg shadow-photon-900/40 transition-transform hover:scale-105 active:scale-95"
          aria-label={playing ? "Pause" : "Play"}
        >
          {playing ? "⏸" : "▶"}
        </button>
        <button
          onClick={() => scrub(Math.max(0, tRef.current - 3))}
          className="shrink-0 rounded-lg bg-ink-800 px-2.5 py-1.5 text-xs font-bold text-slate-300 hover:bg-ink-700"
          title="Back 3 seconds — zoned out? no problem."
        >
          ⏪ 3s
        </button>
        <input
          type="range"
          min={0}
          max={scene.duration}
          step={0.05}
          value={t}
          onChange={(e) => scrub(Number(e.target.value))}
          className="h-1.5 w-full cursor-pointer appearance-none rounded-full bg-ink-700 accent-photon-400"
        />
        <span className="w-20 shrink-0 text-right font-mono text-xs text-slate-500">
          {t.toFixed(1)}s / {scene.duration}s
        </span>
      </div>
    </div>
  );
}
