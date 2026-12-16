import React, { useEffect, useRef, useState } from "react";
import { bugsNow, squash, useBugs } from "../bugs";

// bug bounty: a small worm inches along the bottom of the screen now and
// then, behind the Dock. Inchworm gait: the tail pulls up and the middle arches high while the
// head stays put, then the head reaches forward as the body lies flat again.
// Reduced motion: it lies still, still catchable.
const W = 26; // body length, px
const STEP = 12; // ground gained per arch
const CYCLE = 600; // ms
const G = 13; // ground line inside the box
const ease = (x) => (x < 0.5 ? 2 * x * x : 1 - (-2 * x + 2) ** 2 / 2);
const still = () =>
  window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

// the body, head on the left: both ends rest on the ground and the middle
// lifts into a rounded hump as the body shortens (like the reference worm)
const body = (len, bunch) => {
  const a = 3;
  const b = 3 + len;
  const m = (a + b) / 2;
  const h = 6 * bunch;
  return `M ${a} ${G} C ${a + len * 0.3} ${G} ${m - len * 0.3} ${G - h} ${m} ${G - h} C ${m + len * 0.3} ${G - h} ${b - len * 0.3} ${G} ${b} ${G}`;
};

const BugCrawler = () => {
  const live = useBugs().live("crawler");
  const [crawl, setCrawl] = useState(false);
  const btn = useRef(null);
  const path = useRef([]);

  useEffect(() => {
    if (!live) return;
    if (bugsNow()) return setCrawl(true);
    const first = setTimeout(() => setCrawl(true), 45000);
    const id = setInterval(() => setCrawl(true), 120000);
    return () => {
      clearTimeout(first);
      clearInterval(id);
    };
  }, [live]);

  useEffect(() => {
    if (!crawl || still()) return;
    let t0 = performance.now();
    let raf;
    const frame = (now) => {
      if (!btn.current) return;
      const t = now - t0;
      const c = (t % CYCLE) / CYCLE;
      const start = window.innerWidth + 10 - Math.floor(t / CYCLE) * STEP;
      let head = start;
      let bunch; // 0 flat, 1 fully arched
      if (c < 0.5) bunch = ease(c * 2);
      else {
        const k = ease((c - 0.5) * 2);
        bunch = 1 - k;
        head = start - STEP * k;
      }
      const d = body(W - STEP * bunch, bunch);
      path.current.forEach((p) => p?.setAttribute("d", d));
      btn.current.style.transform = `translateX(${head}px)`;
      if (head < -40) {
        if (!bugsNow()) return setCrawl(false);
        t0 = now; // preview: go round again
      }
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
  }, [crawl]);

  if (!live || !crawl) return null;
  const flat = body(W, 0);
  return (
    <button
      ref={btn}
      type="button"
      aria-label="🐛"
      onClick={() => squash("crawler")}
      className="fixed bottom-0 left-0 z-[940] motion-reduce:left-[12%]"
    >
      <svg
        width={W + 6}
        height="16"
        viewBox={`0 0 ${W + 6} 16`}
        aria-hidden="true"
      >
        {/* outline, then the body over it, then an eye on the head */}
        <path
          ref={(p) => (path.current[0] = p)}
          d={flat}
          fill="none"
          stroke="#c27587"
          strokeWidth="5.5"
          strokeLinecap="round"
        />
        <path
          ref={(p) => (path.current[1] = p)}
          d={flat}
          fill="none"
          stroke="#d48a9b"
          strokeWidth="3.8"
          strokeLinecap="round"
        />
        <circle cx="3.6" cy={G - 0.6} r="0.9" fill="#333d3d" />
      </svg>
    </button>
  );
};

export default BugCrawler;
