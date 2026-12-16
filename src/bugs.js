import { useEffect, useState } from "react";

// The bug bounty: six harmless bugs hidden around the desktop.
// Finds live in localStorage; a window event tells every listener.
export const BUGS = [
  "typo",
  "clock",
  "crawler",
  "terminal",
  "offbyone",
  "code",
];
const KEY = "bugsFound";
const EVENT = "bug-squashed";

// ?bugs=reset forgets every find, so the bugs come back (for checking)
if (new URLSearchParams(window.location.search).get("bugs") === "reset")
  try {
    localStorage.removeItem(KEY);
  } catch {
    // storage blocked: nothing was saved anyway
  }

// ponytail: module flag set by Desktop; phones have no Dock or menu bar to
// show the bounty, so the bugs stay away there
export const bounty = { on: false };

export const found = () => {
  try {
    return JSON.parse(localStorage.getItem(KEY)) || [];
  } catch {
    return [];
  }
};

export const squash = (id) => {
  const list = found();
  if (!bounty.on || list.includes(id)) return;
  const next = [...list, id];
  try {
    localStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    // storage blocked: the find still counts for this visit's toast
  }
  window.dispatchEvent(
    new CustomEvent(EVENT, { detail: { id, count: next.length } }),
  );
};

// re-renders on every find; `on` is false on phones
export const useBugs = () => {
  const [list, setList] = useState(found);
  useEffect(() => {
    const on = () => setList(found());
    window.addEventListener(EVENT, on);
    return () => window.removeEventListener(EVENT, on);
  }, []);
  return { found: list, live: (id) => bounty.on && !list.includes(id) };
};

export const onSquash = (fn) => {
  const h = (e) => fn(e.detail);
  window.addEventListener(EVENT, h);
  return () => window.removeEventListener(EVENT, h);
};

// ?bugs=now fires the clock glitch and the crawler right away (previews)
export const bugsNow = () =>
  new URLSearchParams(window.location.search).get("bugs") === "now";
