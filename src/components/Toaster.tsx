"use client";

/**
 * Toast + confetti + floating XP system — the instant-feedback layer.
 * Every meaningful action gets a toast; XP gains get a floating "+15 XP".
 */

import { createContext, useCallback, useContext, useRef, useState } from "react";

interface Toast {
  id: number;
  kind: "success" | "error" | "info" | "xp";
  message: string;
}

interface ToastCtx {
  toast: (message: string, kind?: Toast["kind"]) => void;
  xp: (amount: number, label?: string) => void;
}

const Ctx = createContext<ToastCtx>({ toast: () => {}, xp: () => {} });
export const useToast = () => useContext(Ctx);

export function ToasterProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);
  const [bursts, setBursts] = useState<{ id: number; x: number; y: number }[]>([]);
  const [floaters, setFloaters] = useState<{ id: number; amount: number; label: string }[]>([]);
  const idRef = useRef(0);

  const toast = useCallback((message: string, kind: Toast["kind"] = "success") => {
    const id = ++idRef.current;
    setToasts((t) => [...t.slice(-3), { id, kind, message }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), kind === "error" ? 4500 : 3200);
  }, []);

  const xp = useCallback((amount: number, label = "XP") => {
    const id = ++idRef.current;
    setFloaters((f) => [...f, { id, amount, label }]);
    // confetti burst for chunky gains
    if (amount >= 15) {
      const bid = ++idRef.current;
      setBursts((b) => [...b, { id: bid, x: window.innerWidth - 140, y: 120 }]);
      setTimeout(() => setBursts((b) => b.filter((x) => x.id !== bid)), 1400);
    }
    setTimeout(() => setFloaters((f) => f.filter((x) => x.id !== id)), 1100);
  }, []);

  return (
    <Ctx.Provider value={{ toast, xp }}>
      {children}

      {/* toasts */}
      <div className="pointer-events-none fixed bottom-5 left-1/2 z-[60] flex w-full max-w-sm -translate-x-1/2 flex-col gap-2 px-4">
        {toasts.map((t) => (
          <div
            key={t.id}
            className={`animate-slide-up pointer-events-auto rounded-xl border px-4 py-3 text-sm font-semibold shadow-xl backdrop-blur ${
              t.kind === "success"
                ? "border-teal-500/40 bg-teal-950/90 text-teal-200"
                : t.kind === "error"
                  ? "border-rose-500/40 bg-rose-950/90 text-rose-200"
                  : t.kind === "xp"
                    ? "border-lime-neon/40 bg-[#1a2405]/95 text-lime-neon"
                    : "border-ink-600 bg-ink-850/95 text-slate-200"
            }`}
          >
            {t.kind === "success" && "✅ "}
            {t.kind === "error" && "⚠️ "}
            {t.message}
          </div>
        ))}
      </div>

      {/* floating XP */}
      <div className="pointer-events-none fixed right-8 top-16 z-[70] flex flex-col items-end gap-1">
        {floaters.map((f) => (
          <div key={f.id} className="animate-xp-float text-xl font-black text-lime-neon drop-shadow-[0_2px_8px_rgba(182,255,60,0.5)]">
            +{f.amount} {f.label}
          </div>
        ))}
      </div>

      {/* confetti */}
      {bursts.map((b) => (
        <Confetti key={b.id} x={b.x} y={b.y} />
      ))}
    </Ctx.Provider>
  );
}

function Confetti({ x, y }: { x: number; y: number }) {
  const pieces = Array.from({ length: 26 }, (_, i) => {
    const ang = (i / 26) * Math.PI * 2 + Math.random() * 0.5;
    const dist = 60 + Math.random() * 90;
    return {
      dx: Math.cos(ang) * dist,
      dy: Math.sin(ang) * dist - 40,
      color: ["#b6ff3c", "#598bff", "#2dd4bf", "#fbbf24", "#fb7185", "#a78bfa"][i % 6],
      r: 2 + Math.random() * 4,
      rot: Math.random() * 360,
    };
  });
  return (
    <div className="fixed z-[65]" style={{ left: x, top: y }}>
      {pieces.map((p, i) => (
        <span
          key={i}
          className="absolute block rounded-sm"
          style={{
            width: p.r * 2,
            height: p.r * 1.4,
            background: p.color,
            transform: `rotate(${p.rot}deg)`,
            animation: `confetti-fly-${i % 2} 1.2s ease-out forwards`,
            // custom prop consumed by keyframes below via inline target
            ["--dx" as any]: `${p.dx}px`,
            ["--dy" as any]: `${p.dy}px`,
          }}
        />
      ))}
      <style>{`
        @keyframes confetti-fly-0 {
          0% { opacity: 1; transform: translate(0,0) rotate(0deg); }
          100% { opacity: 0; transform: translate(var(--dx), var(--dy)) rotate(540deg); }
        }
        @keyframes confetti-fly-1 {
          0% { opacity: 1; transform: translate(0,0) rotate(0deg); }
          70% { opacity: 1; }
          100% { opacity: 0; transform: translate(var(--dx), calc(var(--dy) + 120px)) rotate(-480deg); }
        }
      `}</style>
    </div>
  );
}
