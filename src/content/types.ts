/** Content model — all theory is written as ADHD-friendly micro-lessons. */

export interface CheckQuestion {
  q: string;
  options: string[];
  answer: number; // index
  why: string; // one-line instant feedback
}

export interface LessonCard {
  heading: string;
  body: string; // short, punchy paragraph
  formula?: string; // plain-text formula shown in a highlight box
  tip?: string; // "remember this" callout
}

export interface Lesson {
  id: string;
  topicId: string;
  title: string;
  minutes: number; // promised micro-length (2–4 min)
  hook: string; // the "why care" first line
  cards: LessonCard[];
  pitfalls: string[]; // "brain traps"
  checks: CheckQuestion[];
  sceneId?: string; // manim-style animation to show
}

export interface Topic {
  id: string;
  title: string;
  emoji: string;
  color: string; // tailwind gradient classes
  accent: string; // hex for charts
  blurb: string;
  lessons: Lesson[];
}

export interface Problem {
  id: string;
  topicId: string;
  title: string;
  difficulty: 1 | 2 | 3 | 4 | 5;
  source: string; // e.g. "Olympiad classic · Mechanics"
  statement: string;
  options: string[];
  answer: number;
  hint: string;
  solution: string;
  tags: string[];
  sceneId?: string;
}
