import { useEffect, useState, useSyncExternalStore } from "react";

const KEY = "bio3-repro-2027-v1";
const mem: Record<string, string> = {};

function read(): string | null {
  try {
    const v = localStorage.getItem(KEY);
    if (v) return v;
  } catch {
    /* التخزين غير متاح: نستخدم الذاكرة */
  }
  return mem[KEY] ?? null;
}
function write(v: string) {
  mem[KEY] = v;
  try {
    localStorage.setItem(KEY, v);
  } catch {
    /* بديل الذاكرة */
  }
}

export interface Attempt {
  id: number;
  date: string;
  mode: string;
  lesson: number;
  mcq: number;
  essay: number;
  total: number;
  perLesson: Record<number, number>;
  secs: number;
}
export interface State {
  theme: "light" | "dark";
  lessons: Record<number, boolean>;
  quiz: Record<number, number>;
  traps: Record<string, boolean>;
  orgs: Record<string, boolean>;
  games: Record<string, { best: number; plays: number; bestStreak: number }>;
  samples: string[];
  attempts: Attempt[];
  topics: Record<string, { c: number; t: number; lesson: number }>;
}

function initial(): State {
  const dark = typeof matchMedia !== "undefined" && matchMedia("(prefers-color-scheme: dark)").matches;
  const base: State = {
    theme: dark ? "dark" : "light",
    lessons: {},
    quiz: {},
    traps: {},
    orgs: {},
    games: {},
    samples: [],
    attempts: [],
    topics: {},
  };
  try {
    const raw = read();
    if (raw) return { ...base, ...JSON.parse(raw) };
  } catch {
    /* بيانات تالفة: نبدأ من جديد */
  }
  return base;
}

let state: State = initial();
const subs = new Set<() => void>();

function applyTheme() {
  if (typeof document !== "undefined") document.documentElement.classList.toggle("dark", state.theme === "dark");
}
applyTheme();

export function update(fn: (s: State) => Partial<State>) {
  state = { ...state, ...fn(state) };
  write(JSON.stringify(state));
  applyTheme();
  subs.forEach((f) => f());
}
export function useStore(): State {
  return useSyncExternalStore(
    (cb) => {
      subs.add(cb);
      return () => subs.delete(cb);
    },
    () => state,
    () => state
  );
}

export function toggleTheme() {
  update((s) => ({ theme: s.theme === "dark" ? "light" : "dark" }));
}

/* ----- الموجّه بالـ hash ----- */
export function useRoute(): { page: string; arg: string } {
  const get = () => {
    const h = (typeof location !== "undefined" ? location.hash : "").replace(/^#\/?/, "");
    const [page, arg] = h.split("/");
    return { page: page || "home", arg: arg || "" };
  };
  const [r, setR] = useState(get);
  useEffect(() => {
    const on = () => {
      setR(get());
      window.scrollTo({ top: 0 });
    };
    window.addEventListener("hashchange", on);
    return () => window.removeEventListener("hashchange", on);
  }, []);
  return r;
}
