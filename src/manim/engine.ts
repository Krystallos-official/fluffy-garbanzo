/**
 * Manim-style animation engine for the browser.
 *
 * Like 3b1b's Manim, scenes are declarative timelines of mobjects and
 * animations (FadeIn, Create, Transform, Write…). But instead of pre-rendered
 * video, every scene is a pure function of time `t`, which makes it
 * scrubbable, pausable, and speed-adjustable — exactly what ADHD brains need
 * (rewind the exact moment you zoned out, no seeking through a video).
 */

export type Vec2 = { x: number; y: number };

export interface SceneApi {
  t: number; // current time in seconds
  w: number; // canvas logical width
  h: number; // canvas logical height
  ctx: CanvasRenderingContext2D;
}

export interface SceneMeta {
  id: string;
  title: string;
  caption: string;
  duration: number; // seconds
  tags: string[];
  run: (api: SceneApi) => void;
}

/* ---------------------------------- math --------------------------------- */

export const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
/** Smooth 0→1 progress of a sub-phase between t0 and t1. */
export const phase = (t: number, t0: number, t1: number) => {
  if (t <= t0) return 0;
  if (t >= t1) return 1;
  const x = (t - t0) / (t1 - t0);
  return x * x * (3 - 2 * x); // smoothstep
};
/** Value visible only during [t0, t1] with fade in/out of `fade` seconds. */
export const window_ = (t: number, t0: number, t1: number, fade = 0.35) =>
  Math.min(phase(t, t0, t0 + fade), 1 - phase(t, t1 - fade, t1));
/** Piecewise time remap: maps [in0,in1] -> [out0,out1], clamped. */
export const remap = (t: number, in0: number, in1: number, out0: number, out1: number) =>
  lerp(out0, out1, clamp((t - in0) / (in1 - in0), 0, 1));

/* ------------------------------- primitives ------------------------------ */

export function line(ctx: CanvasRenderingContext2D, a: Vec2, b: Vec2, color: string, width = 2.5) {
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(a.x, a.y);
  ctx.lineTo(b.x, b.y);
  ctx.stroke();
}

/** "Create" animation: draw a segment progressively (0..1). */
export function createLine(ctx: CanvasRenderingContext2D, a: Vec2, b: Vec2, p: number, color: string, width = 2.5) {
  if (p <= 0) return;
  const end = { x: lerp(a.x, b.x, p), y: lerp(a.y, b.y, p) };
  line(ctx, a, end, color, width);
}

export function arrow(ctx: CanvasRenderingContext2D, a: Vec2, b: Vec2, color: string, width = 3) {
  line(ctx, a, b, color, width);
  const ang = Math.atan2(b.y - a.y, b.x - a.x);
  const head = 10 + width;
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(b.x, b.y);
  ctx.lineTo(b.x - head * Math.cos(ang - 0.42), b.y - head * Math.sin(ang - 0.42));
  ctx.lineTo(b.x - head * Math.cos(ang + 0.42), b.y - head * Math.sin(ang + 0.42));
  ctx.closePath();
  ctx.fill();
}

export function circle(
  ctx: CanvasRenderingContext2D,
  c: Vec2,
  r: number,
  opts: { fill?: string; stroke?: string; width?: number; alpha?: number } = {}
) {
  ctx.save();
  ctx.globalAlpha = opts.alpha ?? 1;
  ctx.beginPath();
  ctx.arc(c.x, c.y, r, 0, Math.PI * 2);
  if (opts.fill) {
    ctx.fillStyle = opts.fill;
    ctx.fill();
  }
  if (opts.stroke) {
    ctx.strokeStyle = opts.stroke;
    ctx.lineWidth = opts.width ?? 2;
    ctx.stroke();
  }
  ctx.restore();
}

export function dot(ctx: CanvasRenderingContext2D, c: Vec2, r: number, color: string) {
  circle(ctx, c, r, { fill: color });
}

export function label(
  ctx: CanvasRenderingContext2D,
  text: string,
  pos: Vec2,
  opts: { color?: string; size?: number; alpha?: number; align?: CanvasTextAlign; italic?: boolean; bold?: boolean } = {}
) {
  ctx.save();
  ctx.globalAlpha = opts.alpha ?? 1;
  ctx.fillStyle = opts.color ?? "#e2e8f0";
  const style = opts.italic ? "italic " : "";
  const weight = opts.bold ? "700" : "500";
  ctx.font = `${style}${weight} ${opts.size ?? 15}px ui-monospace, SFMono-Regular, Menlo, monospace`;
  ctx.textAlign = opts.align ?? "left";
  ctx.textBaseline = "middle";
  ctx.fillText(text, pos.x, pos.y);
  ctx.restore();
}

/** "Write" animation: reveal text character by character. */
export function writeText(
  ctx: CanvasRenderingContext2D,
  text: string,
  pos: Vec2,
  p: number,
  opts: { color?: string; size?: number; align?: CanvasTextAlign; bold?: boolean } = {}
) {
  const n = Math.round(clamp(p, 0, 1) * text.length);
  label(ctx, text.slice(0, n), pos, opts);
}

/** Formula box — the manim "Tex" look. */
export function formula(
  ctx: CanvasRenderingContext2D,
  text: string,
  pos: Vec2,
  alpha: number,
  opts: { size?: number; color?: string } = {}
) {
  if (alpha <= 0) return;
  ctx.save();
  ctx.globalAlpha = alpha;
  const size = opts.size ?? 17;
  ctx.font = `italic 600 ${size}px ui-monospace, SFMono-Regular, Menlo, monospace`;
  const w = ctx.measureText(text).width;
  const pad = 12;
  ctx.fillStyle = "rgba(53, 99, 255, 0.14)";
  ctx.strokeStyle = "rgba(89, 139, 255, 0.5)";
  ctx.lineWidth = 1.5;
  roundRect(ctx, pos.x - pad, pos.y - size * 0.85, w + pad * 2, size * 1.7, 8);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = opts.color ?? "#bcd2ff";
  ctx.textBaseline = "middle";
  ctx.fillText(text, pos.x, pos.y);
  ctx.restore();
}

export function roundRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

export function dashed(ctx: CanvasRenderingContext2D, a: Vec2, b: Vec2, color: string, width = 1.5) {
  ctx.save();
  ctx.setLineDash([6, 6]);
  line(ctx, a, b, color, width);
  ctx.restore();
}

export function axes(
  ctx: CanvasRenderingContext2D,
  origin: Vec2,
  w: number,
  h: number,
  color = "rgba(148,163,184,0.5)"
) {
  line(ctx, { x: origin.x, y: origin.y }, { x: origin.x + w, y: origin.y }, color, 1.5);
  line(ctx, { x: origin.x, y: origin.y }, { x: origin.x, y: origin.y - h }, color, 1.5);
}

/** Trace a parametric curve up to progress p (0..1). */
export function traceCurve(
  ctx: CanvasRenderingContext2D,
  fn: (u: number) => Vec2,
  p: number,
  color: string,
  width = 2.5,
  samples = 160
) {
  if (p <= 0) return;
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.lineCap = "round";
  ctx.beginPath();
  const n = Math.max(2, Math.floor(samples * p));
  for (let i = 0; i <= n; i++) {
    const pt = fn(i / samples);
    if (i === 0) ctx.moveTo(pt.x, pt.y);
    else ctx.lineTo(pt.x, pt.y);
  }
  ctx.stroke();
}

/* ------------------------------ scene registry --------------------------- */

const REGISTRY = new Map<string, SceneMeta>();

export function registerScene(scene: SceneMeta) {
  REGISTRY.set(scene.id, scene);
}

export function getScene(id?: string): SceneMeta | undefined {
  return id ? REGISTRY.get(id) : undefined;
}

export function allScenes(): SceneMeta[] {
  return [...REGISTRY.values()];
}
