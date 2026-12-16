import { useState } from "react";
import { today } from "../../season";

// One puzzle a day, the same for everyone; #1 was 2026-12-16.
const EPOCH = Date.UTC(2026, 11, 16);
export const dayNo = () => {
  const d = today();
  return (
    Math.floor(
      (Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) - EPOCH) / 864e5,
    ) + 1
  );
};
// today's result and the streak, kept in this browser
export const useDaily = (game) => {
  const key = `daily:${game}`;
  const load = () => {
    try {
      return JSON.parse(localStorage.getItem(key)) || {};
    } catch {
      return {};
    }
  };
  const [saved, setSaved] = useState(load);
  const n = dayNo();
  const finish = (result) => {
    const streak = saved.last === n - 1 ? (saved.streak || 0) + 1 : 1;
    const next = { last: n, streak, result };
    try {
      localStorage.setItem(key, JSON.stringify(next));
    } catch {
      // storage blocked: today's result still shows until a reload
    }
    setSaved(next);
  };
  return {
    n,
    done: saved.last === n ? saved.result : null,
    streak: saved.last >= n - 1 ? saved.streak || 0 : 0,
    finish,
  };
};

export const copy = (text) => navigator.clipboard?.writeText(text);

// the same random numbers for everyone on a given day (mulberry32)
export const seeded = (seed) => () => {
  seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
