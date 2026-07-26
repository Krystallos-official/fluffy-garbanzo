import {
  SceneMeta, registerScene, phase, window_, remap, lerp, clamp,
  line, arrow, circle, dot, label, writeText, formula, dashed, axes, traceCurve, createLine,
} from "./engine";

/**
 * Seven manim-style scenes covering the concepts students struggle to
 * visualize. Every scene is deterministic in t, so learners can scrub back
 * to the exact frame they missed.
 */

const C = {
  bg: "#0b1020",
  sky: "#598bff",
  lime: "#b6ff3c",
  amber: "#fbbf24",
  rose: "#fb7185",
  teal: "#2dd4bf",
  violet: "#a78bfa",
  slate: "rgba(148,163,184,0.55)",
  text: "#e2e8f0",
};

/* ------------------------------ 1. projectile ---------------------------- */

registerScene({
  id: "projectile",
  title: "Projectile = two independent motions",
  caption: "Split it: x glides at constant speed while y accelerates at g. The ghost balls show each motion alone.",
  duration: 12,
  tags: ["mechanics", "kinematics"],
  run: ({ t, w, h, ctx }) => {
    const ground = h - 60;
    const x0 = 70;
    const u = 150; // px/s horizontal
    const vy0 = -210; // px/s up
    const g = 260;

    line(ctx, { x: 40, y: ground }, { x: w - 40, y: ground }, C.slate, 2);

    // phase 1: title
    const titleP = phase(t, 0.2, 1.2);
    writeText(ctx, "Throw it. Now watch the two secret motions inside.", { x: 60, y: 46 }, titleP, { size: 16, color: C.text });

    // launch phase [1.5 .. ]
    const T = 8;
    const tt = clamp(t - 1.5, 0, T);
    const px = x0 + u * tt;
    const py = ground + vy0 * tt + 0.5 * g * tt * tt;
    const hit = py >= ground;
    const dur = hit ? ((-vy0 + Math.sqrt(vy0 * vy0)) / g) : T;

    // parabola trace
    traceCurve(
      ctx,
      (s) => {
        const ts = s * dur;
        return { x: x0 + u * ts, y: ground + vy0 * ts + 0.5 * g * ts * ts };
      },
      clamp(tt / dur, 0, 1),
      C.sky,
      2
    );

    // ghost: horizontal-only ball
    const gA = window_(t, 2.2, dur + 1.5);
    if (gA > 0) {
      ctx.save(); ctx.globalAlpha = gA * 0.7;
      dot(ctx, { x: px, y: ground - 14 }, 7, C.teal);
      label(ctx, "x: v = const", { x: px - 30, y: ground + 26 }, { color: C.teal, size: 12 });
      ctx.restore();
    }
    // ghost: vertical-only ball
    const gB = window_(t, 3.4, dur + 1.5);
    if (gB > 0) {
      ctx.save(); ctx.globalAlpha = gB * 0.7;
      dot(ctx, { x: x0, y: Math.min(py, ground) }, 7, C.rose);
      dashed(ctx, { x: x0, y: ground }, { x: x0, y: ground + vy0 * dur * 0.5 }, "rgba(251,113,133,0.35)");
      label(ctx, "y: a = g", { x: x0 + 10, y: ground - 150 }, { color: C.rose, size: 12 });
      ctx.restore();
    }

    // the real ball + velocity vector
    if (tt > 0) {
      const bx = hit ? px : px;
      const by = hit ? ground : py;
      dot(ctx, { x: bx, y: by }, 9, C.amber);
      if (!hit && t > 4.6) {
        const vx = u, vyy = vy0 + g * tt;
        const sc = 0.32;
        arrow(ctx, { x: bx, y: by }, { x: bx + vx * sc, y: by }, C.teal, 2.5);
        arrow(ctx, { x: bx, y: by }, { x: bx, y: by + vyy * sc }, C.rose, 2.5);
        arrow(ctx, { x: bx, y: by }, { x: bx + vx * sc, y: by + vyy * sc }, C.amber, 2.5);
        label(ctx, "vₓ", { x: bx + vx * sc * 0.5, y: by - 12 }, { color: C.teal, size: 12 });
        label(ctx, "v_y", { x: bx + 8, y: by + vyy * sc * 0.6 }, { color: C.rose, size: 12 });
      }
    }

    formula(ctx, "x = uₓt    y = u_yt − ½gt²", { x: w / 2 - 110, y: h - 24 }, window_(t, 6, 12));
  },
});

/* ----------------------------- 2. SHM + circle --------------------------- */

registerScene({
  id: "shm",
  title: "SHM is circular motion in disguise",
  caption: "Spin a dot around a circle and look at its shadow — pure sine wave. This is every oscillator in physics.",
  duration: 11,
  tags: ["waves", "oscillations"],
  run: ({ t, w, h, ctx }) => {
    const cx = w * 0.28, cy = h * 0.48, R = Math.min(w, h) * 0.26;
    const omega = 1.6;
    const ang = omega * clamp(t - 1.2, 0, 999);

    circle(ctx, { x: cx, y: cy }, R, { stroke: C.slate, width: 1.5 });
    const px = cx + R * Math.cos(ang);
    const py = cy - R * Math.sin(ang);

    const showP = phase(t, 0.3, 1.1);
    if (showP > 0) {
      ctx.save(); ctx.globalAlpha = showP;
      label(ctx, "reference circle", { x: cx - 55, y: cy - R - 16 }, { color: C.slate, size: 12 });
      ctx.restore();
    }

    if (t > 1.2) {
      dashed(ctx, { x: px, y: py }, { x: px, y: cy }, "rgba(182,255,60,0.5)");
      dashed(ctx, { x: px, y: py }, { x: cx, y: py }, "rgba(182,255,60,0.25)");
      arrow(ctx, { x: cx, y: cy }, { x: px, y: py }, C.violet, 2.5);
      dot(ctx, { x: px, y: py }, 8, C.violet);
    }

    // the "shadow" — vertical SHM on the right
    const barX = w * 0.58;
    line(ctx, { x: barX, y: cy - R - 20 }, { x: barX, y: cy + R + 20 }, C.slate, 2);
    const sy = cy - R * Math.sin(ang);
    dashed(ctx, { x: px, y: py }, { x: barX, y: sy }, "rgba(167,139,250,0.4)");
    dot(ctx, { x: barX, y: sy }, 9, C.lime);
    label(ctx, "shadow = SHM", { x: barX + 14, y: sy }, { color: C.lime, size: 12 });

    // sine trace unrolling
    const startX = barX + 30;
    traceCurve(
      ctx,
      (s) => ({ x: startX + s * (w - startX - 30), y: cy - R * Math.sin(ang - s * 8) }),
      phase(t, 2.2, 3.2),
      C.sky,
      2.5
    );

    writeText(ctx, "y(t) = A·sin(ωt)", { x: 50, y: 40 }, phase(t, 4.5, 5.5), { size: 15, color: C.text });
    formula(ctx, "x(t) = A·cos(ωt + φ)", { x: 40, y: h - 30 }, window_(t, 6, 11));
    label(ctx, "T = 2π/ω", { x: w - 110, y: h - 30 }, { color: C.amber, size: 13, alpha: window_(t, 7, 11) });
  },
});

/* -------------------------------- 3. beats ------------------------------- */

registerScene({
  id: "beats",
  title: "Beats: two close frequencies fight",
  caption: "Two waves nearly in step keep syncing and clashing. The loud–soft pulse rate equals |f₁ − f₂|.",
  duration: 11,
  tags: ["waves", "sound"],
  run: ({ t, w, h, ctx }) => {
    const x0 = 50, x1 = w - 40, midY = h * 0.42;
    const tt = clamp(t, 0, 999);

    const drawWave = (y: number, f: number, color: string, alpha = 1) => {
      ctx.save(); ctx.globalAlpha = alpha;
      ctx.strokeStyle = color; ctx.lineWidth = 2.2; ctx.beginPath();
      for (let x = x0; x <= x1; x += 3) {
        const u = (x - x0) / (x1 - x0);
        const yv = y - 26 * Math.sin(u * Math.PI * 2 * f - tt * 4);
        if (x === x0) ctx.moveTo(x, yv); else ctx.lineTo(x, yv);
      }
      ctx.stroke(); ctx.restore();
    };

    writeText(ctx, "f₁ = 5.0 Hz", { x: x0, y: h * 0.16 }, phase(t, 0.3, 1), { size: 13, color: C.sky });
    writeText(ctx, "f₂ = 5.5 Hz", { x: x0, y: h * 0.3 }, phase(t, 1, 1.7), { size: 13, color: C.rose });

    drawWave(h * 0.16, 5.0, C.sky, phase(t, 0.3, 1.2));
    drawWave(h * 0.3, 5.5, C.rose, phase(t, 1, 1.9));

    // sum with envelope
    const sumA = phase(t, 2.4, 3.4);
    label(ctx, "f₁ + f₂  →  amplitude wobbles at |f₁ − f₂|", { x: x0, y: midY - 66 }, { color: C.text, size: 13, alpha: sumA });
    ctx.save(); ctx.globalAlpha = sumA;
    // envelope
    ctx.strokeStyle = "rgba(182,255,60,0.55)"; ctx.lineWidth = 1.5; ctx.setLineDash([5, 5]);
    for (const sgn of [1, -1]) {
      ctx.beginPath();
      for (let x = x0; x <= x1; x += 3) {
        const u = (x - x0) / (x1 - x0);
        const env = 52 * Math.abs(Math.cos(u * Math.PI * 2 * 0.25 - tt * 0.2));
        const yv = midY + sgn * env;
        if (x === x0) ctx.moveTo(x, yv); else ctx.lineTo(x, yv);
      }
      ctx.stroke();
    }
    ctx.setLineDash([]);
    ctx.strokeStyle = C.lime; ctx.lineWidth = 2.4; ctx.beginPath();
    for (let x = x0; x <= x1; x += 2) {
      const u = (x - x0) / (x1 - x0);
      const carrier = Math.sin(u * Math.PI * 2 * 5.25 - tt * 4);
      const env = Math.cos(u * Math.PI * 2 * 0.25 - tt * 0.2);
      const yv = midY - 52 * carrier * env;
      if (x === x0) ctx.moveTo(x, yv); else ctx.lineTo(x, yv);
    }
    ctx.stroke(); ctx.restore();

    formula(ctx, "f_beat = |f₁ − f₂|", { x: w / 2 - 90, y: h - 40 }, window_(t, 5, 11));
    label(ctx, "tune a guitar: listen for the wobble → 0", { x: x0, y: h - 70 }, { color: C.slate, size: 12, alpha: window_(t, 6.5, 11) });
  },
});

/* ----------------------------- 4. double slit ---------------------------- */

registerScene({
  id: "doubleslit",
  title: "Young's double slit, live",
  caption: "Every point on the screen adds up two ripples. Where crests meet crests: bright. Crest meets trough: dark.",
  duration: 12,
  tags: ["waves", "optics"],
  run: ({ t, w, h, ctx }) => {
    const slitX = w * 0.22;
    const d = 46;
    const screenX = w - 60;
    const cy = h / 2;
    const tt = clamp(t, 0, 999);

    // wavefronts from both slits
    const s1 = { x: slitX, y: cy - d / 2 };
    const s2 = { x: slitX, y: cy + d / 2 };

    const drawRipples = (s: { x: number; y: number }, alpha: number) => {
      ctx.save(); ctx.globalAlpha = alpha;
      const maxR = w;
      for (let r = (tt * 70) % 34; r < maxR; r += 34) {
        ctx.strokeStyle = "rgba(89,139,255,0.5)";
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.arc(s.x, s.y, r, -Math.PI / 2.2, Math.PI / 2.2);
        ctx.stroke();
      }
      ctx.restore();
    };

    // barrier
    ctx.fillStyle = "#1d2850";
    ctx.fillRect(slitX - 4, 20, 8, cy - d / 2 - 14);
    ctx.fillRect(slitX - 4, cy - d / 2 + 14, 8, d - 28);
    ctx.fillRect(slitX - 4, cy + d / 2 + 14, 8, h - cy - d / 2 - 34);

    drawRipples(s1, phase(t, 0.6, 1.6));
    drawRipples(s2, phase(t, 0.6, 1.6));

    // screen with interference pattern
    const patA = phase(t, 3.2, 4.4);
    if (patA > 0) {
      const lambda = 34;
      for (let y = 30; y < h - 30; y += 2) {
        const r1 = Math.hypot(screenX - s1.x, y - s1.y);
        const r2 = Math.hypot(screenX - s2.x, y - s2.y);
        const phaseDiff = ((r2 - r1) / lambda) * Math.PI * 2;
        const bright = Math.pow((1 + Math.cos(phaseDiff)) / 2, 3);
        ctx.fillStyle = `rgba(188,210,255,${bright * patA})`;
        ctx.fillRect(screenX, y, 10, 2);
      }
      label(ctx, "screen", { x: screenX - 8, y: 24 }, { color: C.slate, size: 11, alpha: patA });
    }

    // path-difference callout
    const callA = window_(t, 5.5, 12);
    if (callA > 0) {
      const target = { x: screenX, y: cy - 70 };
      ctx.save(); ctx.globalAlpha = callA;
      line(ctx, s1, target, C.teal, 1.6);
      line(ctx, s2, target, C.rose, 1.6);
      label(ctx, "r₁", { x: (s1.x + target.x) / 2, y: (s1.y + target.y) / 2 - 10 }, { color: C.teal, size: 12 });
      label(ctx, "r₂", { x: (s2.x + target.x) / 2, y: (s2.y + target.y) / 2 + 14 }, { color: C.rose, size: 12 });
      ctx.restore();
    }

    formula(ctx, "d·sinθ = mλ  (bright)   ·   Δy = λD/d", { x: 40, y: h - 26 }, window_(t, 7, 12));
  },
});

/* ------------------------------- 5. RC charge ---------------------------- */

registerScene({
  id: "rc",
  title: "Capacitor charging: the τ clock",
  caption: "Current starts huge and decays as the capacitor fills. One τ = 63% full. Five τ = done.",
  duration: 12,
  tags: ["em", "capacitors"],
  run: ({ t, w, h, ctx }) => {
    const ox = 70, oy = h - 70;
    const gw = w - 140, gh = h - 160;
    axes(ctx, { x: ox, y: oy }, gw, gh);
    label(ctx, "V", { x: ox - 24, y: oy - gh }, { color: C.slate, size: 12 });
    label(ctx, "t", { x: ox + gw + 8, y: oy }, { color: C.slate, size: 12 });

    const tau = gw / 5;
    const V0 = gh * 0.86;

    // V0 reference
    dashed(ctx, { x: ox, y: oy - V0 }, { x: ox + gw, y: oy - V0 }, "rgba(251,191,36,0.5)");
    label(ctx, "V₀ (battery)", { x: ox + gw - 92, y: oy - V0 - 12 }, { color: C.amber, size: 11 });

    // charge curve
    const prog = clamp((t - 1.2) / 7.5, 0, 1);
    traceCurve(
      ctx,
      (s) => ({ x: ox + s * gw, y: oy - V0 * (1 - Math.exp(-5 * s)) }),
      prog,
      C.sky,
      3
    );

    // τ markers
    const marks = [1, 2, 3, 5];
    const pcts = [63, 86, 95, 99];
    marks.forEach((m, i) => {
      const mA = window_(t, 2.5 + i * 1.1, 12);
      if (mA <= 0) return;
      const x = ox + (m / 5) * gw;
      const y = oy - V0 * (1 - Math.exp(-m));
      ctx.save(); ctx.globalAlpha = mA;
      dashed(ctx, { x, y: oy }, { x, y }, "rgba(182,255,60,0.4)");
      dot(ctx, { x, y }, 5, C.lime);
      label(ctx, `${m}τ → ${pcts[i]}%`, { x: x - 14, y: y - 16 }, { color: C.lime, size: 11 });
      ctx.restore();
    });

    // moving dot
    if (prog > 0 && prog < 1) {
      const x = ox + prog * gw;
      const y = oy - V0 * (1 - Math.exp(-5 * prog));
      dot(ctx, { x, y }, 6, C.amber);
    }

    formula(ctx, "V(t) = V₀(1 − e^(−t/RC))", { x: ox + 10, y: 44 }, window_(t, 0.5, 12));
    label(ctx, "τ = RC is the stopwatch of every capacitor problem", { x: ox + 10, y: 70 }, { color: C.slate, size: 12, alpha: window_(t, 8.5, 12) });
  },
});

/* ---------------------------- 6. Kepler areas ---------------------------- */

registerScene({
  id: "kepler",
  title: "Kepler II: equal areas, equal times",
  caption: "A planet speeds up near the star and slows far away — but the area its radius sweeps per second never changes.",
  duration: 13,
  tags: ["mechanics", "gravity"],
  run: ({ t, w, h, ctx }) => {
    const cx = w * 0.46, cy = h * 0.52;
    const a = Math.min(w, h) * 0.4, e = 0.55;
    const b = a * Math.sqrt(1 - e * e);
    const fx = cx - a * e; // star at focus

    // ellipse
    ctx.save();
    ctx.strokeStyle = C.slate; ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.ellipse(cx, cy, a, b, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();

    // star
    dot(ctx, { x: fx, y: cy }, 10, C.amber);
    circle(ctx, { x: fx, y: cy }, 16, { stroke: "rgba(251,191,36,0.35)", width: 1 });
    label(ctx, "star (focus)", { x: fx - 30, y: cy + 30 }, { color: C.amber, size: 11 });

    // solve Kepler's equation M = E − e·sinE for true motion
    const period = 8;
    const M = ((clamp(t - 1, 0, 999) / period) * Math.PI * 2) % (Math.PI * 2);
    let E = M;
    for (let i = 0; i < 6; i++) E = M + e * Math.sin(E);
    const ex = a * (Math.cos(E) - e);
    const ey = b * Math.sin(E);
    const p = { x: cx + ex, y: cy - ey };

    // swept-area wedge (last 1/8 of orbit) — constant area, watch the shape morph
    const sweepA = window_(t, 2.5, 13);
    if (sweepA > 0) {
      ctx.save(); ctx.globalAlpha = sweepA * 0.5;
      ctx.fillStyle = C.teal;
      ctx.beginPath();
      ctx.moveTo(fx, cy);
      for (let k = 0; k <= 24; k++) {
        const Mk = M - (k / 24) * (Math.PI * 2) * 0.125;
        let Ek = Mk;
        for (let i = 0; i < 6; i++) Ek = Mk + e * Math.sin(Ek);
        ctx.lineTo(cx + a * (Math.cos(Ek) - e), cy - b * Math.sin(Ek));
      }
      ctx.closePath(); ctx.fill();
      ctx.restore();
      label(ctx, "same area in same time — always", { x: 40, y: 40 }, { color: C.teal, size: 13, alpha: sweepA });
    }

    line(ctx, { x: fx, y: cy }, p, "rgba(226,232,240,0.6)", 1.5);
    dot(ctx, p, 8, C.sky);

    // speed hint
    const speed = Math.hypot(-a * Math.sin(E), b * Math.cos(E)) / (1 - e * Math.cos(E));
    const near = Math.cos(E) > 0.5;
    label(ctx, near ? "periapsis: fast 🏃" : Math.cos(E) < -0.5 ? "apoapsis: slow 🚶" : "", { x: p.x + 14, y: p.y - 12 }, { color: C.rose, size: 12 });

    formula(ctx, "T² ∝ r³   ·   v = √(GM/r)", { x: 40, y: h - 26 }, window_(t, 6, 13));
  },
});

/* ------------------------------ 7. collision ----------------------------- */

registerScene({
  id: "collision",
  title: "Momentum: the books always balance",
  caption: "A heavy cart smacks a light one and they stick. Momentum is perfectly conserved; kinetic energy is not.",
  duration: 12,
  tags: ["mechanics", "momentum"],
  run: ({ t, w, h, ctx }) => {
    const ground = h * 0.62;
    line(ctx, { x: 40, y: ground + 24 }, { x: w - 40, y: ground + 24 }, C.slate, 2);

    const m1 = 2, m2 = 1, u1 = 160;
    const vFinal = (m1 * u1) / (m1 + m2); // px/s after sticking

    const collideAt = w * 0.45;
    const tHit = 2.2;
    const tt = t;

    let x1: number, x2: number, stuck = false;
    if (tt < tHit) {
      x1 = 60 + u1 * (tt - 0.8 > 0 ? tt - 0.8 : 0);
      x2 = collideAt + 90;
    } else {
      x1 = collideAt + vFinal * (tt - tHit);
      x2 = x1 + 90;
      stuck = true;
    }

    const drawCart = (x: number, wdt: number, color: string, mass: string) => {
      ctx.fillStyle = color;
      ctx.beginPath();
      const rr = 8;
      const y = ground - 34;
      ctx.moveTo(x + rr, y); ctx.arcTo(x + wdt, y, x + wdt, y + 34, rr); ctx.arcTo(x + wdt, y + 34, x, y + 34, rr); ctx.arcTo(x, y + 34, x, y, rr); ctx.arcTo(x, y, x + wdt, y, rr);
      ctx.fill();
      dot(ctx, { x: x + 20, y: ground + 6 }, 8, "#0f1630");
      dot(ctx, { x: x + wdt - 20, y: ground + 6 }, 8, "#0f1630");
      label(ctx, mass, { x: x + wdt / 2, y: y + 17 }, { color: "#0b1020", size: 14, bold: true, align: "center" });
    };

    // momentum arrows above
    const arrowY = ground - 96;
    if (!stuck && tt >= 0.8) {
      arrow(ctx, { x: x1 + 35, y: arrowY }, { x: x1 + 35 + 90, y: arrowY }, C.sky, 3);
      label(ctx, "p = 2m·v", { x: x1 + 60, y: arrowY - 16 }, { color: C.sky, size: 12 });
    }
    if (stuck) {
      arrow(ctx, { x: x1 + 60, y: arrowY }, { x: x1 + 60 + 60, y: arrowY }, C.lime, 3);
      label(ctx, "p = 3m·(⅔v) — same total!", { x: x1 + 40, y: arrowY - 16 }, { color: C.lime, size: 12 });
    }

    drawCart(x1, 70, C.sky, "2m");
    drawCart(x2, 60, C.rose, "m");

    if (stuck) {
      // energy comparison bars
      const bx = w - 190;
      const keBefore = 0.5 * m1 * u1 * u1;
      const keAfter = 0.5 * (m1 + m2) * vFinal * vFinal;
      const sc = 0.0035;
      label(ctx, "kinetic energy:", { x: bx, y: 60 }, { color: C.slate, size: 12 });
      ctx.fillStyle = C.sky; ctx.fillRect(bx, 74, keBefore * sc, 12);
      label(ctx, "before", { x: bx + keBefore * sc + 8, y: 80 }, { color: C.sky, size: 11 });
      ctx.fillStyle = C.lime; ctx.fillRect(bx, 96, keAfter * sc, 12);
      label(ctx, `after — ${(100 * keAfter / keBefore).toFixed(0)}%`, { x: bx + keAfter * sc + 8, y: 102 }, { color: C.lime, size: 11 });
      label(ctx, "the rest → heat & dent 🔨", { x: bx, y: 124 }, { color: C.rose, size: 11, alpha: window_(t, 5, 12) });
    }

    formula(ctx, "m₁u₁ + m₂u₂ = (m₁+m₂)v", { x: 40, y: h - 26 }, window_(t, 3.2, 12));
  },
});
