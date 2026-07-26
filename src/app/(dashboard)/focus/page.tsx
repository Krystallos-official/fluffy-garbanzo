"use client";

/**
 * Focus sprint: a Pomodoro timer wired into XP. The whole page is ONE thing
 * (a timer) — zero navigation temptation while it runs. 1 XP per focused
 * minute, auto-logged on completion.
 */

import { useCallback, useEffect, useRef, useState } from "react";
import { api } from "@/lib/client";
import { useToast } from "@/components/Toaster";

const PRESETS = [
  { label: "Quick burst", min: 10, emoji: "⚡" },
  { label: "Classic sprint", min: 25, emoji: "🍅" },
  { label: "Deep dive", min: 50, emoji: "🤿" },
];

const TIPS = [
  "Phone in another room. Not on silent — in another room.",
  "One tab. If you need another, write it down and keep going.",
  "Stuck? Write the exact question you're stuck on, then keep moving.",
  "Fidgeting is fine. Leaving the chair is the only failure mode.",
  "You don't need to feel like starting. Start, feelings follow.",
];

export default function FocusPage() {
  const { toast, xp } = useToast();
  const [durationMin, setDurationMin] = useState(25);
  const [label, setLabel] = useState("Physics grind");
  const [remaining, setRemaining] = useState(25 * 60);
  const [running, setRunning] = useState(false);
  const [tip] = useState(() => TIPS[Math.floor(Math.random() * TIPS.length)]);
  const [stats, setStats] = useState<{ totalMinutes: number; sessionCount: number; sessions: { duration_min: number; label: string; created_at: string }[] } | null>(null);
  const startRef = useRef(0);
  const logging = useRef(false);

  const loadStats = useCallback(() => {
    api("/api/focus").then(setStats).catch(() => {});
  }, []);
  useEffect(loadStats, [loadStats]);

  useEffect(() => {
    if (!running) return;
    const t = setInterval(() => {
      setRemaining((r) => {
        if (r <= 1) {
          clearInterval(t);
          finish();
          return 0;
        }
        return r - 1;
      });
    }, 1000);
    return () => clearInterval(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [running]);

  const choosePreset = (min: number) => {
    setDurationMin(min);
    setRemaining(min * 60);
    setRunning(false);
  };

  const start = () => {
    startRef.current = Date.now();
    setRemaining(durationMin * 60);
    setRunning(true);
  };

  const finish = async () => {
    if (logging.current) return;
    logging.current = true;
    setRunning(false);
    try {
      const res = await api<{ reward: { delta: number } }>("/api/focus", {
        method: "POST",
        body: JSON.stringify({ durationMin, label }),
      });
      xp(res.reward.delta);
      toast(`Sprint complete! +${res.reward.delta} XP 🧠⚡`);
      loadStats();
    } catch (e: any) {
      toast(e.message, "error");
    } finally {
      logging.current = false;
      setRemaining(durationMin * 60);
    }
  };

  const abandon = async () => {
    setRunning(false);
    const doneMin = Math.floor((durationMin * 60 - remaining) / 60);
    setRemaining(durationMin * 60);
    if (doneMin >= 5) {
      try {
        const res = await api<{ reward: { delta: number } }>("/api/focus", {
          method: "POST",
          body: JSON.stringify({ durationMin: doneMin, label: label + " (cut short)" }),
        });
        xp(res.reward.delta);
        toast(`Partial credit: ${doneMin} min logged, +${res.reward.delta} XP. Starting counts.`, "info");
        loadStats();
      } catch (e: any) {
        toast(e.message, "error");
      }
    } else {
      toast("Under 5 minutes — nothing logged, no shame. Try the 10-min burst.", "info");
    }
  };

  const total = durationMin * 60;
  const pct = ((total - remaining) / total) * 100;
  const mm = String(Math.floor(remaining / 60)).padStart(2, "0");
  const ss = String(remaining % 60).padStart(2, "0");
  const R = 120;
  const circ = 2 * Math.PI * R;

  return (
    <div className="space-y-8">
      <header className="text-center">
        <h1 className="text-2xl font-black tracking-tight sm:text-3xl">⏱️ Focus Sprint</h1>
        <p className="mx-auto mt-1 max-w-lg text-sm text-slate-400">
          One timer. One task. 1 XP per focused minute, straight into your streak. Partial credit after 5 minutes — starting is the win.
        </p>
      </header>

      <div className="mx-auto max-w-md space-y-6">
        {/* the ring */}
        <div className="card relative flex flex-col items-center p-8">
          <svg width="280" height="280" viewBox="0 0 280 280" className="-rotate-90">
            <circle cx="140" cy="140" r={R} fill="none" stroke="#1d2850" strokeWidth="14" />
            <circle
              cx="140"
              cy="140"
              r={R}
              fill="none"
              stroke={running ? "#b6ff3c" : "#598bff"}
              strokeWidth="14"
              strokeLinecap="round"
              strokeDasharray={circ}
              strokeDashoffset={circ * (1 - pct / 100)}
              style={{ transition: "stroke-dashoffset 1s linear, stroke 0.3s" }}
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center" style={{ paddingTop: 8 }}>
            <div className="font-mono text-6xl font-black tabular-nums text-slate-50">
              {mm}:{ss}
            </div>
            <div className="mt-1 text-xs font-bold uppercase tracking-widest text-slate-500">
              {running ? "focus in progress" : "ready when you are"}
            </div>
          </div>
        </div>

        {/* controls */}
        {!running ? (
          <>
            <div className="grid grid-cols-3 gap-2">
              {PRESETS.map((p) => (
                <button
                  key={p.min}
                  onClick={() => choosePreset(p.min)}
                  className={`rounded-xl border px-3 py-3 text-center transition-all ${
                    durationMin === p.min
                      ? "border-photon-400/60 bg-photon-600/25 text-slate-100"
                      : "border-ink-600/60 bg-ink-850 text-slate-400 hover:bg-ink-800"
                  }`}
                >
                  <div className="text-xl">{p.emoji}</div>
                  <div className="text-sm font-black">{p.min} min</div>
                  <div className="text-[10px] opacity-70">{p.label}</div>
                </button>
              ))}
            </div>
            <input
              className="input text-center"
              value={label}
              maxLength={60}
              onChange={(e) => setLabel(e.target.value)}
              placeholder="What are you focusing on?"
            />
            <button onClick={start} className="btn-lime w-full py-4 text-lg">
              ▶ Start {durationMin}-min sprint · +{durationMin} XP
            </button>
          </>
        ) : (
          <div className="space-y-3">
            <div className="rounded-xl border border-amber-500/30 bg-amber-950/30 px-4 py-3 text-center text-sm text-amber-200">
              💡 {tip}
            </div>
            <button onClick={abandon} className="btn-ghost w-full">
              ⏹ Stop early {`(keep credit if ≥5 min)`}
            </button>
          </div>
        )}

        {/* history */}
        {stats && (
          <div className="card p-5">
            <div className="flex items-center justify-between">
              <h2 className="font-bold text-slate-100">📜 Recent sprints</h2>
              <span className="text-xs text-slate-500">
                {stats.sessionCount} total · {stats.totalMinutes} min lifetime
              </span>
            </div>
            {stats.sessions.length === 0 ? (
              <p className="mt-3 text-sm text-slate-500">No sprints yet. Your brain has no idea how good 25 focused minutes feels.</p>
            ) : (
              <ul className="mt-3 space-y-2">
                {stats.sessions.slice(0, 6).map((s, i) => (
                  <li key={i} className="flex items-center justify-between text-sm">
                    <span className="min-w-0 truncate text-slate-400">
                      🍅 {s.label}
                    </span>
                    <span className="shrink-0 font-bold text-slate-300">{s.duration_min} min</span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
