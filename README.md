# ⚛️ Photon — Physics Olympiad Prep, Built for ADHD Brains

A full-stack learning platform that takes the **whole olympiad physics syllabus** and rebuilds it around how ADHD minds actually learn: tiny lessons, instant feedback, visible progress, and gamification that keeps the dopamine honest.

## ▶️ Quick start

```bash
npm install
npm run dev        # http://localhost:3000
```

That's it. The SQLite database (`data/app.sqlite`) is created and seeded automatically on first run — no setup, no env vars.

**Demo account:** `ada@photon.dev` / `demo1234` (or click "Try the demo account" on the login page). Registration is open and instant.

For production: `npm run build && npm start`.

> Requires Node ≥ 22.5 (uses the built-in `node:sqlite` — zero native dependencies).

## 🧠 The ADHD design (every feature is on purpose)

| ADHD problem | Photon's answer |
| --- | --- |
| Walls of text kill focus | **Micro-lessons (2–4 min)**: one idea per card, hook first, formula in a box |
| "Where do I even start?" | Dashboard shows **exactly one next action** ("Next: Kinematics in 3 Moves · 3 min") |
| Delayed feedback = no dopamine | **Instant-feedback problems**: answer → color → hint → full solution in seconds |
| Zoning out of videos | **Scrub-able manim-style animations** — pure functions of time, so you can rewind the exact frame you missed, pause forever, or 2× when locked in |
| No sense of progress | **XP, 12 rank titles, levels, streaks, confetti**, floating "+15 XP", leaderboard |
| Time blindness / can't start | **Built-in Pomodoro**: 1 XP per focused minute, partial credit after 5 min (starting is the win) |
| Exam panic | **One question per screen**, hideable countdown, answer rail, review that explains every miss |
| Forgetting formulas | **SM-2 spaced repetition flashcards** with a pre-loaded formula deck |
| Overwhelm | Clean dark UI, one sidebar, empty states that tell you the *smallest* next step |

## 🗺️ Feature map

- **Auth** — email/password (scrypt hashing), 30-day sessions, httpOnly cookies, server-side route gating, demo account
- **Learn** — 6 topics × 22 micro-lessons (Mechanics, Waves & Optics, E&M, Thermo, Modern, Relativity & Astro), each with idea cards, formula boxes, "brain trap" warnings, quick-check quizzes with instant feedback
- **Animations** — 7 manim-style canvas scenes: projectile decomposition, SHM & the reference circle, beats, double-slit interference, RC charging with τ markers, Kepler's equal areas, inelastic collision momentum accounting
- **Practice** — 24 original olympiad-style PYQ problems with difficulty ratings, hints and full solutions; topic filters; **create/delete your own problems** (full CRUD)
- **Mock Tests** — 3 seeded timed papers + **custom mock builder** (pick problems → timed paper); exam runner with countdown, question rail, auto-submit, per-question review (full CRUD on custom mocks)
- **Flashcards** — SM-2 spaced repetition (forgot/hard/good/easy grading), due queue, create/edit/delete cards
- **Notes** — color-coded capture wall with pinning, topic tags (full CRUD, optimistic updates with rollback)
- **Focus Sprint** — Pomodoro timer wired to XP with session history
- **Leaderboard** — podium + top 25 + your always-visible row, rank titles from *Curious Quark* to *Medal Machine*
- **Dashboard** — level ring, streak, topic map, weekly focus bars, XP feed

## 🏗️ Tech stack

- **Next.js 15 (App Router) + React 19 + TypeScript**
- **Tailwind CSS** — custom dark "ink/photon" theme, shimmer skeletons, confetti + XP-float animations
- **SQLite via Node's built-in `node:sqlite`** — persistent file storage in `data/`, WAL mode, foreign keys
- **Custom session auth** — scrypt password hashing, timing-safe comparison, cookie sessions
- **Hand-rolled manim-style engine** (`src/manim/`) — declarative scenes as pure functions of `t` with smoothstep phases, `Create`/`Write`/`FadeIn`-style helpers, drawn on canvas

```
src/
├── app/
│   ├── (auth)/            login, register
│   ├── (dashboard)/       layout (auth gate + sidebar) and 10 feature pages
│   └── api/               17 route handlers (auth, learn, problems, exams, notes, flashcards, focus, leaderboard, stats)
├── components/            Sidebar, ManimPlayer, ProblemCard, Toaster (toast+confetti+XP), ui kit
├── content/               topics.ts (22 lessons), problems.ts (24 problems), seed.ts
├── lib/                   db, auth, xp (+ xp-server), seed, bootstrap, api helpers
└── manim/                 engine.ts + scenes.ts
```

## 💾 Data & persistence

All data lives in `data/app.sqlite` (gitignored). Users, sessions, lesson progress, problem attempts, custom problems, exams & attempts, notes, flashcards (with SRS state), focus sessions, and the XP event log all survive restarts. Delete the `data/` folder to reset to a fresh seeded state.

## 📝 A note on the problem bank

The 24 practice problems and 3 mock papers are **original problems written in classic olympiad style** (standard physics setups, fresh statements, full solutions) — designed for instant-feedback drilling rather than reproducing any specific past paper.
