import React, { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import Window from "../components/Window";
import { copy, seeded, useDaily } from "./daily/daily";
import StreakIcon from "../assets/icons/streak.png";
import grabSound from "../assets/sounds/pixel/grab.mp3";
import tickSound from "../assets/sounds/pixel/tick.mp3";
import lockSound from "../assets/sounds/pixel/lock.mp3";
import goodSound from "../assets/sounds/pixel/good.mp3";
import perfectSound from "../assets/sounds/pixel/perfect.mp3";
import okSound from "../assets/sounds/pixel/ok.mp3";
import missSound from "../assets/sounds/pixel/miss.mp3";
import zoomInSound from "../assets/sounds/pixel/zoomIn.mp3";
import zoomOutSound from "../assets/sounds/pixel/zoomOut.mp3";
import doneSound from "../assets/sounds/pixel/done.mp3";

// sound effects: five recorded clicks (mouse, double click, camera shutter,
// two buttons) David picked, trimmed; miss and zoom-out are pitched down
const SOUNDS = {
  grab: grabSound,
  tick: tickSound,
  lock: lockSound,
  good: goodSound,
  perfect: perfectSound,
  ok: okSound,
  miss: missSound,
  zoomIn: zoomInSound,
  zoomOut: zoomOutSound,
  done: doneSound,
};
const MUTE = "pixel:muted";
const isMuted = () => localStorage.getItem(MUTE) === "1";
const play = (name) => {
  if (isMuted()) return;
  const a = new Audio(SOUNDS[name]);
  a.volume = 0.5;
  a.play().catch(() => {}); // autoplay blocked before any click: stay quiet
};

const TIME = 15; // seconds to lock in each round

const W = 520;
const H = 300;
const CARD = { w: 70, h: 90 };
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

const BAR = 320; // the level round's bar length
// Swiss print: paper, black ink, one signal red for what you move
const PAPER = "#f2efe8";
const INK = "#141414";
const RED = "#e63312";
const P = RED; // what you move
const B = INK; // what stays put
const SANS = '"Helvetica Neue", Helvetica, Arial, sans-serif';

// every kind of round for day n, laid out from the day's seed; four of them
// are played (see makeRounds)
export const allRounds = (n) => {
  const r = seeded(n * 7919);
  const rnd = (a, b) => Math.round(a + r() * (b - a));
  const side = () => (r() < 0.5 ? -1 : 1);
  const fw = rnd(240, 400);
  const fh = rnd(150, 240);
  // the frame's size and shape make the round hard, not where it sits: from
  // day 2 it's centred (still drawn, so the rest of the day stays the same)
  const fx0 = rnd(20, W - fw - 20);
  const fy0 = rnd(20, H - fh - 20);
  const fx = n < NEW_FROM ? fx0 : Math.round((W - fw) / 2);
  const fy = n < NEW_FROM ? fy0 : Math.round((H - fh) / 2);
  const s = rnd(36, 64);
  const radius = rnd(6, 44);
  const y0 = rnd(150, 210);
  const left = rnd(40, 120);
  const right = rnd(330, 410);
  // left/right are the side cards' left edges; mid is the centre of the
  // middle card when both gaps are equal
  const mid = (left + right + CARD.w) / 2;
  const h = rnd(100, 180);
  const R = rnd(30, 80);
  const a0p = [rnd(40, 140), rnd(40, 260)];
  const b0p = [rnd(380, 480), rnd(40, 260)];
  // from day 2 the line keeps its length and angle but sits centred
  const dx = n < NEW_FROM ? 0 : W / 2 - (a0p[0] + b0p[0]) / 2;
  const dy = n < NEW_FROM ? 0 : H / 2 - (a0p[1] + b0p[1]) / 2;
  const a = [a0p[0] + dx, a0p[1] + dy];
  const b = [b0p[0] + dx, b0p[1] + dy];
  const half = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  const x0 = rnd(60, 200);
  const first = [
    {
      kind: "center",
      frame: { x: fx, y: fy, width: fw, height: fh },
      s,
      target: [fx + (fw - s) / 2, fy + (fh - s) / 2],
      start: [
        r() < 0.5 ? fx + 6 : fx + fw - s - 6,
        r() < 0.5 ? fy + 6 : fy + fh - s - 6,
      ],
    },
    {
      kind: "radius",
      target: radius,
      start: radius > 25 ? radius - rnd(14, 22) : radius + rnd(14, 22),
    },
    { kind: "baseline", target: y0, start: y0 + side() * rnd(25, 60) },
    {
      kind: "spacing",
      left,
      right,
      target: mid,
      start: mid + side() * rnd(25, 60),
    },
    // v is the tilt in degrees; scored by how far apart the two ends sit
    { kind: "level", target: 0, start: side() * rnd(3, 9) },
    { kind: "square", h, target: h, start: h + side() * rnd(30, 70) },
    { kind: "size", target: R, start: clamp(R + side() * rnd(15, 30), 8, 100) },
    {
      kind: "midpoint",
      a,
      b,
      target: half,
      start: [
        clamp(half[0] + side() * rnd(40, 90), 10, W - 10),
        clamp(half[1] + side() * rnd(25, 50), 10, H - 10),
      ],
    },
    { kind: "align", target: x0, start: x0 + side() * rnd(25, 60) },
  ];
  // the four added on day 2; drawn only now, after every draw above, so the
  // nine first rounds of earlier days keep their layout
  const L = rnd(150, 250);
  const RE = rnd(22, 34);
  const LV = rnd(130, 190);
  const hub = [rnd(170, 350), rnd(115, 185)];
  const rr = rnd(60, 100);
  const a0 = r() * 360;
  return [
    ...first,
    // illusions: arrow fins, a crowd of circles, and tall beats wide
    { kind: "arrows", target: L, start: L + side() * rnd(30, 60) },
    {
      kind: "crowd",
      target: RE,
      start: clamp(RE + side() * rnd(10, 18), 8, 56),
    },
    { kind: "tall", target: LV, start: LV + side() * rnd(25, 50) },
    {
      kind: "hub",
      rr,
      a0,
      target: hub,
      start: [hub[0] + side() * rnd(30, 50), hub[1] + side() * rnd(20, 40)],
    },
  ];
};

// today's four rounds, the same for everyone (seeded by the day number)
export const NEW_FROM = 2; // the puzzle that first draws from all 13
export const makeRounds = (n) => {
  const r = seeded(n * 104729);
  return allRounds(n)
    .slice(0, n < NEW_FROM ? 9 : undefined)
    .map((round) => ({ round, k: r() }))
    .sort((x, y) => x.k - y.k)
    .slice(0, 4)
    .map((x) => x.round);
};

const POINT = ["center", "midpoint", "hub"];
const errorOf = (round, v) => {
  if (POINT.includes(round.kind))
    return Math.hypot(v[0] - round.target[0], v[1] - round.target[1]);
  if (round.kind === "level")
    return BAR * Math.abs(Math.sin((v * Math.PI) / 180));
  return Math.abs(v - round.target);
};

const move = (round, v, dx, dy) => {
  switch (round.kind) {
    case "center":
      return [
        clamp(v[0] + dx, 0, W - round.s),
        clamp(v[1] + dy, 0, H - round.s),
      ];
    case "midpoint":
    case "hub":
      return [clamp(v[0] + dx, 0, W), clamp(v[1] + dy, 0, H)];
    case "arrows":
      return clamp(v + dx, 40, W - 80);
    case "crowd":
      return clamp(v + dx / 2, 6, 60);
    case "tall":
      return clamp(v - dy, 30, 230);
    case "radius":
      return clamp(v + dx / 2, 0, 70);
    case "baseline":
      return clamp(v + dy, 40, H - 10);
    case "level":
      return clamp(v + dy / 8, -30, 30);
    case "square":
      return clamp(v + dx, 20, W - 40);
    case "size":
      return clamp(v + dx / 2, 4, 110);
    case "align":
      return clamp(v + dx, 10, W - 300);
    default: // spacing
      return clamp(v + dx, round.left + CARD.w * 1.5, round.right - CARD.w / 2);
  }
};

// where a miss shows best: [your point, the right point], on straight edges;
// the canvas zooms in between them and the ruler joins them
const D45 = 1 - Math.SQRT1_2; // how far in a rounded corner's 45° point sits
const pins = (round, v) => {
  const tg = round.target;
  switch (round.kind) {
    case "center": // the left edge, halfway down
      return [
        [v[0], v[1] + round.s / 2],
        [tg[0], tg[1] + round.s / 2],
      ];
    case "midpoint":
    case "hub":
      return [v, tg];
    case "arrows": // the right end of your line
      return [
        [(W + v) / 2, 200],
        [(W + tg) / 2, 200],
      ];
    case "crowd":
      return [
        [CROWD + v, H / 2],
        [CROWD + tg, H / 2],
      ];
    case "tall":
      return [
        [W / 2, BASE - v],
        [W / 2, BASE - tg],
      ];
    case "radius":
      return [
        [290 + v * D45, 80 + v * D45],
        [290 + tg * D45, 80 + tg * D45],
      ];
    case "baseline":
      return [
        [270, v],
        [270, tg],
      ];
    case "level": {
      const a = (v * Math.PI) / 180;
      const end = [
        W / 2 + (BAR / 2) * Math.cos(a),
        H / 2 + (BAR / 2) * Math.sin(a),
      ];
      return [end, [W / 2 + BAR / 2, H / 2]];
    }
    case "square":
      return [
        [(W + v) / 2, H / 2],
        [(W + tg) / 2, H / 2],
      ];
    case "size":
      return [
        [380 + v, H / 2],
        [380 + tg, H / 2],
      ];
    case "align":
      return [
        [v, 177],
        [tg, 177],
      ];
    default: // spacing: the middle card's left edge
      return [
        [v - CARD.w / 2, H / 2],
        [tg - CARD.w / 2, H / 2],
      ];
  }
};

// the ruler between your point and the right one
const Ruler = ({ a, b, z = 1 }) => (
  <g className="animate-[pp-fade_.4s_.15s_ease-out_both]">
    <line
      x1={a[0]}
      y1={a[1]}
      x2={b[0]}
      y2={b[1]}
      stroke={INK}
      strokeWidth="1.5"
      vectorEffect="non-scaling-stroke"
    />
    <circle
      cx={a[0]}
      cy={a[1]}
      r={3.5 / z}
      fill={RED}
      stroke={PAPER}
      strokeWidth={1.5 / z}
    />
    <circle
      cx={b[0]}
      cy={b[1]}
      r={3.5 / z}
      fill={INK}
      stroke={PAPER}
      strokeWidth={1.5 / z}
    />
  </g>
);

const ZOOM_UNDER = 15; // misses smaller than this get zoomed into
// the closer you got, the deeper it zooms: the gap fills ~60px of screen,
// so 0.7px off is ×64, 3px ×20, 10px ×6
const zoomFor = (gap) => clamp(60 / Math.max(gap, 0.5), 2, 64);
const ease = (x) => (x < 0.5 ? 4 * x ** 3 : 1 - (-2 * x + 2) ** 3 / 2);

// the pixel grid you see once zoomed in enough to count pixels
const Grid = ({ f, z, opacity }) => {
  const hw = W / z / 2 + 1;
  const hh = H / z / 2 + 1;
  const lines = [];
  for (let x = Math.floor(f[0] - hw); x <= f[0] + hw; x++)
    lines.push(
      <line key={`x${x}`} x1={x} x2={x} y1={f[1] - hh} y2={f[1] + hh} />,
    );
  for (let y = Math.floor(f[1] - hh); y <= f[1] + hh; y++)
    lines.push(
      <line key={`y${y}`} y1={y} y2={y} x1={f[0] - hw} x2={f[0] + hw} />,
    );
  return (
    <g stroke={INK} strokeOpacity={0.14 * opacity} strokeWidth="1">
      {lines.map((l) =>
        React.cloneElement(l, { vectorEffect: "non-scaling-stroke" }),
      )}
    </g>
  );
};

const quality = (e) => (e < 2 ? INK : e < 6 ? "#9b958a" : RED); // the squares
const scoreInk = (e) => (e < 6 ? INK : RED); // the numbers
const RATINGS = [4, 12, 30]; // total px under which you get rating 0, 1, 2

const px = (e) => `${e.toFixed(1)}px`;
const GHOST = {
  fill: "none",
  stroke: INK,
  strokeWidth: 1.5,
  strokeDasharray: "4 3",
  vectorEffect: "non-scaling-stroke",
  className: "animate-[pp-fade_.4s_ease-out_both]",
};

// a paragraph as two grey-blue lines of text
const Para = ({ x, y, fill, widths }) =>
  widths.map((w, k) => (
    <rect
      key={k}
      x={x}
      y={y + k * 26}
      width={w}
      height={14}
      rx="3"
      fill={fill}
    />
  ));

// a horizontal line with fins at both ends: "in" fins point back over the
// line (>—<, looks longer), "out" ones are arrowheads (<—>, looks shorter)
const FIN = 18;
const Fins = ({ y, len, fins, stroke }) => {
  const x1 = (W - len) / 2;
  const x2 = (W + len) / 2;
  const d = fins === "in" ? -FIN : FIN;
  return (
    <g stroke={stroke} strokeWidth="3" strokeLinecap="round" fill="none">
      <line x1={x1} x2={x2} y1={y} y2={y} />
      <path
        d={`M${x1 + d} ${y - FIN} L${x1} ${y} L${x1 + d} ${y + FIN} M${x2 - d} ${y - FIN} L${x2} ${y} L${x2 - d} ${y + FIN}`}
      />
    </g>
  );
};
// a circle ringed by others; the ring's spacing follows its radius
const CROWD = 380; // your circle's centre x
const Ring = ({ cx, r, n, size, gap, turn = 0, fill }) =>
  Array.from({ length: n }, (_, k) => {
    const a = ((turn + (360 / n) * k) * Math.PI) / 180;
    return (
      <circle
        key={k}
        cx={cx + (r + gap + size) * Math.cos(a)}
        cy={H / 2 + (r + gap + size) * Math.sin(a)}
        r={size}
        fill={fill}
      />
    );
  });
const BASE = 255; // the tall round's base line

const Scene = ({ round, v, locked }) => {
  const k = round.kind;
  if (k === "arrows")
    return (
      <>
        <Fins y={100} len={round.target} fins="in" stroke={B} />
        <Fins y={200} len={v} fins="out" stroke={P} />
        {locked && (
          <line
            x1={(W - round.target) / 2}
            x2={(W + round.target) / 2}
            y1="200"
            y2="200"
            {...GHOST}
          />
        )}
      </>
    );
  if (k === "crowd")
    return (
      <>
        <Ring cx={140} r={round.target} n={6} size={30} gap={14} fill={B} />
        <circle cx="140" cy={H / 2} r={round.target} fill={B} />
        <Ring cx={CROWD} r={v} n={8} size={8} gap={10} turn={22.5} fill={P} />
        <circle cx={CROWD} cy={H / 2} r={v} fill={P} />
        {locked && <circle cx={CROWD} cy={H / 2} r={round.target} {...GHOST} />}
      </>
    );
  if (k === "tall")
    return (
      <>
        <line
          x1={(W - round.target) / 2}
          x2={(W + round.target) / 2}
          y1={BASE}
          y2={BASE}
          stroke={B}
          strokeWidth="4"
          strokeLinecap="round"
        />
        <line
          x1={W / 2}
          x2={W / 2}
          y1={BASE}
          y2={BASE - v}
          stroke={P}
          strokeWidth="4"
          strokeLinecap="round"
        />
        {locked && (
          <line
            x1={W / 2 - 40}
            x2={W / 2 + 40}
            y1={BASE - round.target}
            y2={BASE - round.target}
            {...GHOST}
          />
        )}
      </>
    );
  if (k === "hub") {
    const { rr, a0, target } = round;
    const at = (deg) => {
      const a = (deg * Math.PI) / 180;
      return `${target[0] + rr * Math.cos(a)} ${target[1] + rr * Math.sin(a)}`;
    };
    return (
      <>
        {/* 240° of the circle, so the centre has to be found, not seen */}
        <path
          d={`M${at(a0)} A${rr} ${rr} 0 1 1 ${at(a0 + 240)}`}
          fill="none"
          stroke={B}
          strokeWidth="3"
          strokeLinecap="round"
        />
        <circle cx={v[0]} cy={v[1]} r="7" fill={P} />
        {locked && <circle cx={target[0]} cy={target[1]} r="10" {...GHOST} />}
      </>
    );
  }
  if (k === "center") {
    const { frame, s, target } = round;
    return (
      <>
        <rect {...frame} fill="none" stroke={INK} strokeWidth="2" rx="6" />
        <rect x={v[0]} y={v[1]} width={s} height={s} rx="6" fill={P} />
        {locked && (
          <rect
            x={target[0]}
            y={target[1]}
            width={s}
            height={s}
            rx="6"
            {...GHOST}
          />
        )}
      </>
    );
  }
  if (k === "radius")
    return (
      <>
        <rect
          x="90"
          y="80"
          width="140"
          height="140"
          rx={round.target}
          fill={B}
        />
        <rect x="290" y="80" width="140" height="140" rx={v} fill={P} />
        {locked && (
          <rect
            x="290"
            y="80"
            width="140"
            height="140"
            rx={round.target}
            {...GHOST}
          />
        )}
      </>
    );
  if (k === "baseline")
    return (
      <>
        {locked && (
          <line
            x1="20"
            x2={W - 20}
            y1={round.target}
            y2={round.target}
            {...GHOST}
          />
        )}
        <text
          x="50"
          y={round.target}
          fontSize="72"
          fontWeight="800"
          fill={B}
          letterSpacing="-2"
        >
          Pixel
        </text>
        <text x="270" y={v} fontSize="30" fontWeight="700" fill={P}>
          perfect
        </text>
      </>
    );
  if (k === "level")
    return (
      <>
        {locked && (
          <line
            x1={(W - BAR) / 2}
            x2={(W + BAR) / 2}
            y1={H / 2}
            y2={H / 2}
            {...GHOST}
          />
        )}
        <rect
          x={(W - BAR) / 2}
          y={H / 2 - 7}
          width={BAR}
          height="14"
          rx="7"
          fill={P}
          transform={`rotate(${v} ${W / 2} ${H / 2})`}
        />
      </>
    );
  if (k === "square") {
    const { h } = round;
    return (
      <>
        <rect
          x={(W - v) / 2}
          y={(H - h) / 2}
          width={v}
          height={h}
          rx="6"
          fill={P}
        />
        {locked && (
          <rect
            x={(W - h) / 2}
            y={(H - h) / 2}
            width={h}
            height={h}
            rx="6"
            {...GHOST}
          />
        )}
      </>
    );
  }
  if (k === "size")
    return (
      <>
        <circle cx="150" cy={H / 2} r={round.target} fill={B} />
        <circle cx="380" cy={H / 2} r={v} fill={P} />
        {locked && <circle cx="380" cy={H / 2} r={round.target} {...GHOST} />}
      </>
    );
  if (k === "midpoint") {
    const { a, b, target } = round;
    return (
      <>
        <line
          x1={a[0]}
          y1={a[1]}
          x2={b[0]}
          y2={b[1]}
          stroke={B}
          strokeWidth="2"
          strokeLinecap="round"
        />
        <circle cx={a[0]} cy={a[1]} r="6" fill={B} />
        <circle cx={b[0]} cy={b[1]} r="6" fill={B} />
        <circle cx={v[0]} cy={v[1]} r="7" fill={P} />
        {locked && <circle cx={target[0]} cy={target[1]} r="10" {...GHOST} />}
      </>
    );
  }
  if (k === "align")
    return (
      <>
        {locked && (
          <line
            x1={round.target}
            x2={round.target}
            y1="50"
            y2="250"
            {...GHOST}
          />
        )}
        <Para x={round.target} y={70} fill={B} widths={[280, 190]} />
        <Para x={v} y={170} fill={P} widths={[250, 140]} />
      </>
    );
  const y = (H - CARD.h) / 2;
  const card = (x, fill) => (
    <rect x={x} y={y} width={CARD.w} height={CARD.h} rx="8" fill={fill} />
  );
  return (
    <>
      {card(round.left, B)}
      {card(round.right, B)}
      {card(v - CARD.w / 2, P)}
      {locked && (
        <rect
          x={round.target - CARD.w / 2}
          y={y}
          width={CARD.w}
          height={CARD.h}
          rx="8"
          {...GHOST}
        />
      )}
    </>
  );
};

// time left until local midnight, when the next puzzle comes out
// everyone's totals today in 2.5px bins up to 40px+, yours in red
const BINS = 16;
const binOf = (band) => Math.min(BINS - 1, Math.floor(band / 5)); // band = 0.5px
const Stats = ({ s }) => {
  const { t, i18n } = useTranslation();
  const bins = Array(BINS).fill(0);
  s.bands.forEach(([b, k]) => (bins[binOf(b)] += k));
  const max = Math.max(...bins);
  return (
    <div className="w-[230px] pb-1.5">
      <div className="flex h-[30px] items-end gap-[2px] border-b border-[#141414]">
        {bins.map((k, i) => (
          <span
            key={i}
            className="flex-1"
            style={{
              height: `${(k / max) * 100}%`,
              minHeight: k ? 2 : 0,
              background: i === binOf(s.band) ? RED : INK,
            }}
          />
        ))}
      </div>
      <p className="mt-2 whitespace-nowrap text-[11px] font-bold uppercase tracking-[0.12em]">
        {t("desktop.pixel.played", {
          count: s.players,
          n: s.players.toLocaleString(i18n.language),
        })}{" "}
        · {t("desktop.pixel.avg", { px: px(s.avg) })}
      </p>
      <p className="text-[13px] text-[#141414]/60">
        {s.beat === null
          ? t("desktop.pixel.first")
          : t("desktop.pixel.beat", { p: s.beat })}
      </p>
    </div>
  );
};

// the stats service; off locally unless REACT_APP_STATS_API points at one
const API =
  window.location.hostname === "davidbeltra.com"
    ? "https://api.davidbeltra.com"
    : process.env.REACT_APP_STATS_API;

const posting = new Set(); // days whose total is on its way

const NextIn = () => {
  const { t } = useTranslation();
  const [now, setNow] = useState(Date.now);
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);
  const midnight = new Date(now);
  midnight.setHours(24, 0, 0, 0);
  const s = Math.max(0, Math.floor((midnight - now) / 1000));
  const hms = [s / 3600, (s / 60) % 60, s % 60]
    .map((x) => String(Math.floor(x)).padStart(2, "0"))
    .join(":");
  return (
    <span>
      {t("desktop.pixel.nextIn")}{" "}
      <span className="font-bold tabular-nums text-[#141414]">{hms}</span>
    </span>
  );
};

// Pixel Perfect: four judge-by-eye rounds a day, scored in pixels off.
const PixelPerfect = ({ win }) => {
  const phone = !!win.phone; // a full-screen sheet on phones
  const { t, i18n } = useTranslation();
  const { n, done, streak, finish } = useDaily("pixel");
  const [rounds] = useState(() => makeRounds(n));
  const [errs, setErrs] = useState([]);
  const [vs, setVs] = useState([]); // where you left each shape
  const [lockedNow, setLocked] = useState(false);
  const [vNow, setV] = useState(rounds[0].start);
  // on the results screen, a row reopens that round as you left it
  const [review, setReview] = useState(null);
  const reviewing = !!done?.vs && review !== null;
  const locked = reviewing || lockedNow;
  const v = reviewing ? done.vs[review] : vNow;
  const drag = useRef(null);
  const vRef = useRef(v);
  vRef.current = v;
  const [muted, setMuted] = useState(isMuted);
  const [started, setStarted] = useState(false); // the clock waits for Start
  const all = done ? done.errs : errs;
  const i = reviewing
    ? review
    : Math.min(errs.length - (lockedNow ? 1 : 0), rounds.length - 1);
  const round = rounds[i];
  const last = reviewing ? all[review] : errs[errs.length - 1];

  // after a near miss the canvas zooms in on it: zt goes 0 (whole canvas)
  // to 1 (zoomed); the view box follows it
  const [zt, setZt] = useState(0);
  const [zoomed, setZoomed] = useState(false);
  // only while a round is on screen, so reopening one from the results
  // zooms in again
  const canZoom = locked && (!done || reviewing) && last < ZOOM_UNDER;
  // zoom first, then show the answer: hidden until the zoom lands
  const [revealed, setRevealed] = useState(false);
  const hidden = canZoom && !revealed;
  const verdict = (e) =>
    play(e < 0.5 ? "perfect" : e < 2 ? "good" : e < 6 ? "ok" : "miss");
  const ztRef = useRef(0);
  useEffect(() => {
    const from = ztRef.current;
    const to = zoomed ? 1 : 0;
    if (from === to) return undefined;
    const Z = zoomFor(last);
    // in: fast then slowing to a stop, longer the deeper it goes; out: quick
    const dur = to ? 600 + 350 * Math.log2(Z) : 500; // ×64 takes 2.7s
    const curve = to ? (x) => 1 - (1 - x) ** 3 : ease;
    // a shutter click every third of a doubling, so the clicks slow with it
    const n = Math.round(3 * Math.log2(Z));
    let clicked = -1;
    let clickedAt = 0;
    const t0 = performance.now();
    let id;
    const step = (now) => {
      const k = Math.min(1, (now - t0) / dur);
      ztRef.current = from + (to - from) * curve(k);
      setZt(ztRef.current);
      const c = Math.floor(ztRef.current * n);
      // at least 90ms apart, or the fast start blurs into a buzz
      // none at the very end: the ease-out tail already looks still there
      if (to && c > clicked && c < n && now - clickedAt >= 90) {
        clicked = c;
        clickedAt = now;
        play("zoomIn");
      }
      if (k < 1) id = requestAnimationFrame(step);
      else if (to) {
        // the verdict lands with the reveal, replays from the results too;
        // zooming back in by hand after that stays quiet
        if (!revealed) verdict(last);
        setRevealed(true);
      }
    };
    id = requestAnimationFrame(step);
    return () => cancelAnimationFrame(id);
  }, [zoomed, last, revealed]);
  useEffect(() => {
    if (!canZoom) return undefined;
    // just after the lock click
    const id = setTimeout(() => setZoomed(true), 400);
    return () => clearTimeout(id);
  }, [canZoom]);
  const [pa, pb] = locked ? pins(round, v) : [null, null];
  const f = pa ? [(pa[0] + pb[0]) / 2, (pa[1] + pb[1]) / 2] : [W / 2, H / 2];
  const z = zoomFor(last) ** zt; // geometric, so every doubling takes as long
  // the miss stays on screen, gliding to the centre as it zooms
  const cx = f[0] - ((f[0] - W / 2) * (1 - zt)) / z;
  const cy = f[1] - ((f[1] - H / 2) * (1 - zt)) / z;
  const viewBox = `${cx - W / z / 2} ${cy - H / z / 2} ${W / z} ${H / z}`;

  const down = (e) => {
    if (locked || done) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    // the canvas shrinks to fit a phone: scale the drag back to canvas units
    const k = W / e.currentTarget.getBoundingClientRect().width;
    drag.current = { x: e.clientX, y: e.clientY, v, k };
  };
  const onMove = (e) => {
    const d = drag.current;
    if (d)
      setV(move(round, d.v, (e.clientX - d.x) * d.k, (e.clientY - d.y) * d.k));
  };
  const lock = () => {
    drag.current = null;
    const e = Math.round(errorOf(round, vRef.current) * 10) / 10;
    setErrs([...errs, e]);
    setVs([...vs, vRef.current]);
    setLocked(true);
    play("lock");
    // a zoomed miss gets its verdict when the zoom lands
    if (e >= ZOOM_UNDER) setTimeout(() => verdict(e), 250);
  };
  const lockRef = useRef(lock);
  lockRef.current = lock;

  // the countdown: ticks for the last three seconds, locks in at zero
  const [left, setLeft] = useState(TIME);
  useEffect(() => {
    if (!started || locked || done) return undefined;
    const end = Date.now() + TIME * 1000;
    let shown = TIME;
    setLeft(TIME);
    const id = setInterval(() => {
      const ms = end - Date.now();
      setLeft(Math.max(0, ms / 1000));
      const sec = Math.ceil(ms / 1000);
      if (sec < shown) {
        shown = sec;
        if (sec > 0 && sec <= 3) play("tick");
      }
      if (ms <= 0) {
        clearInterval(id);
        lockRef.current();
      }
    }, 50);
    return () => clearInterval(id);
  }, [i, locked, done, started]);
  const resetZoom = () => {
    setZoomed(false);
    setRevealed(false);
    ztRef.current = 0;
    setZt(0);
  };
  const openReview = (k) => {
    resetZoom();
    setReview(k);
  };

  const next = () => {
    if (errs.length === rounds.length) {
      play("done");
      return finish({ errs, vs });
    }
    setV(rounds[errs.length].start);
    setLocked(false);
    resetZoom();
  };
  const total = all.reduce((a, b) => a + b, 0);
  const lang = i18n.resolvedLanguage;
  const URL = `https://davidbeltra.com/${lang === "en" ? "" : `${lang}/`}pixel`;
  const text = `Pixel Perfect #${n}\n${all.map((e) => (e < 2 ? "🟩" : e < 6 ? "🟨" : "🟥")).join("")} ${px(total)}\n${all.map(px).join(" · ")}`;
  const q = encodeURIComponent(`${text}\n${URL}`);
  const SHARE_TO = [
    ["X", `https://x.com/intent/post?text=${q}`],
    ["Bluesky", `https://bsky.app/intent/compose?text=${q}`],
    ["WhatsApp", `https://wa.me/?text=${q}`],
    // LinkedIn only takes a link: the share page's preview card does the rest
    [
      "LinkedIn",
      `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(URL)}`,
    ],
  ];
  const [copied, setCopied] = useState(false);
  // phones have a share sheet that knows the user's own apps
  const sheet = phone && !!navigator.share;
  const share = () => {
    copy(`${text}\n${URL}`);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };
  const rating = RATINGS.findIndex((x) => total < x);

  // send today's total once, then read the day's numbers back
  const [stats, setStats] = useState(null);
  useEffect(() => {
    if (!done || !API) return;
    // marked only once the service has it, so a failed send is retried
    const key = `pixel:posted:${n}`;
    const sent = localStorage.getItem(key);
    if (!sent && posting.has(n)) return; // dev runs effects twice
    if (!sent) posting.add(n);
    const sum = Math.round(total * 10) / 10;
    fetch(
      sent ? `${API}/pixel?day=${n}&total=${sum}` : `${API}/pixel`,
      sent
        ? undefined
        : {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ day: n, total: sum }),
          },
    )
      .then((res) => {
        if (!res.ok) return null;
        if (!sent) localStorage.setItem(key, "1");
        return res.json();
      })
      .then(setStats)
      .catch(() => {}) // offline or over the free limit: no stats today
      .finally(() => posting.delete(n));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [done, n]);

  const label = "text-[11px] font-bold uppercase tracking-[0.12em]";
  const btn = `${label} bg-[#141414] px-4 py-2 text-[#f2efe8] hover:bg-[#e63312]`;

  return (
    <Window
      {...win}
      label={t("desktop.apps.pixel")}
      rect={{ w: 580, h: 500 }}
      className="border border-[#141414] bg-[#f2efe8] text-[#141414]"
      barClassName="h-11 border-b border-[#141414] bg-[#f2efe8]"
      phoneToolbar={
        <button
          type="button"
          onClick={() => {
            localStorage.setItem(MUTE, muted ? "0" : "1");
            setMuted(!muted);
          }}
          aria-pressed={!muted}
          className="px-2 text-[11px] font-bold uppercase tracking-[0.12em] text-white/70"
        >
          {t(muted ? "desktop.pixel.muted" : "desktop.pixel.sound")}
        </button>
      }
      toolbar={
        <span
          style={{ fontFamily: SANS }}
          className="flex flex-1 items-center gap-3"
        >
          <span className="text-[13px] font-bold tracking-tight">
            Pixel Perfect
          </span>
          <span className="text-[13px] tabular-nums text-[#141414]/50">
            No. {n}
          </span>
          <button
            type="button"
            onClick={() => {
              localStorage.setItem(MUTE, muted ? "0" : "1");
              setMuted(!muted);
            }}
            aria-label={t("desktop.pixel.sound")}
            aria-pressed={!muted}
            className="ml-auto text-[11px] font-bold uppercase tracking-[0.12em] text-[#141414]/50 hover:text-[#141414]"
          >
            {t(muted ? "desktop.pixel.muted" : "desktop.pixel.sound")}
          </button>
          <span className="flex items-center gap-1 pr-1">
            {rounds.map((_, k) => (
              <span
                key={k}
                style={{
                  background: k < all.length ? quality(all[k]) : undefined,
                }}
                className={`size-2.5 ${k < all.length ? "" : k === i && !done ? "border border-[#141414]" : "border border-[#141414]/25"}`}
              />
            ))}
          </span>
        </span>
      }
    >
      <div
        style={{ fontFamily: SANS }}
        // one window-sized column, centred when maximized
        className={
          phone
            ? "flex w-full flex-1 flex-col overflow-y-auto px-5 pb-5 pt-4"
            : "m-auto flex max-h-[460px] w-full max-w-[580px] flex-1 flex-col px-[30px] pb-6 pt-5"
        }
      >
        {!done && !started ? (
          <>
            <p className={`${label} flex justify-between`}>
              <span>{t("desktop.pixel.today")}</span>
              {streak > 0 && (
                <span className="flex items-center gap-1.5">
                  {t("desktop.pixel.streak", { count: streak })}
                  <img src={StreakIcon} alt="" className="size-3.5" />
                </span>
              )}
            </p>
            <h2 className="mt-3 text-[64px] font-bold leading-[0.95] tracking-[-0.04em]">
              Pixel
              <br />
              Perfect<span className="text-[#e63312]">.</span>
            </h2>
            <ol className="mt-8 border-t-2 border-[#141414]">
              {[1, 2, 3].map((k) => (
                <li
                  key={k}
                  className="flex items-baseline gap-4 border-b border-[#141414]/20 py-2 text-[15px]"
                >
                  <span className="w-6 font-bold tabular-nums">
                    {String(k).padStart(2, "0")}
                  </span>
                  {t(`desktop.pixel.rules.${k - 1}`, { s: TIME })}
                </li>
              ))}
            </ol>
            <div className="mt-auto flex items-center justify-between">
              <span className="text-[13px] text-[#141414]/60">
                {t("desktop.pixel.daily")}
              </span>
              <button
                type="button"
                onClick={() => {
                  play("grab");
                  setStarted(true);
                }}
                className={btn}
              >
                {t("desktop.pixel.start")}
              </button>
            </div>
          </>
        ) : done && !reviewing ? (
          <>
            <p className={`${label} flex justify-between`}>
              <span>{t("desktop.pixel.offBy")}</span>
              {streak > 0 && (
                <span className="flex items-center gap-1.5">
                  {t("desktop.pixel.streak", { count: streak })}
                  <img src={StreakIcon} alt="" className="size-3.5" />
                </span>
              )}
            </p>
            <div
              className={
                phone
                  ? "mt-1 flex flex-col gap-3"
                  : "mt-1 flex items-end justify-between"
              }
            >
              <p className="text-[72px] font-bold sm:text-[88px] leading-[0.95] tracking-[-0.04em] tabular-nums">
                {total.toFixed(1)}
                <span className="text-[#e63312]">px</span>
              </p>
              {stats?.players > 0 && <Stats s={stats} />}
            </div>
            <p className="mt-2 text-[20px] font-bold tracking-tight">
              {t(`desktop.pixel.rating.${rating < 0 ? 3 : rating}`)}
            </p>
            <ol className="mt-6 border-t-2 border-[#141414]">
              {rounds.map((rd, k) => (
                <li key={rd.kind} className="border-b border-[#141414]/20">
                  <button
                    type="button"
                    disabled={!done.vs}
                    onClick={() => openReview(k)}
                    // phones keep :hover after a tap, so the highlight is desktop only
                    className={`group flex w-full items-baseline gap-4 px-3 py-2 text-left text-[14px] ${phone ? "" : "enabled:hover:bg-[#141414] enabled:hover:text-[#f2efe8]"}`}
                  >
                    <span className="w-6 font-bold tabular-nums">
                      {String(k + 1).padStart(2, "0")}
                    </span>
                    <span className="flex-1">
                      {t(`desktop.pixel.hints.${rd.kind}`)}
                    </span>
                    <span
                      style={{ color: scoreInk(all[k]) }}
                      className={`font-bold tabular-nums ${phone ? "" : "group-enabled:group-hover:!text-[#f2efe8]"}`}
                    >
                      {px(all[k])}
                    </span>
                  </button>
                </li>
              ))}
            </ol>
            <div className="mt-auto">
              <p className="mb-2 flex items-baseline justify-between text-[13px] text-[#141414]/60">
                <span className={`${label} text-[#141414]`}>
                  {t("desktop.pixel.share")}
                </span>
                <NextIn />
              </p>
              <div
                className={`grid gap-2 ${sheet ? "grid-cols-2" : phone ? "grid-cols-3" : "grid-cols-5"}`}
              >
                <button type="button" onClick={share} className={btn}>
                  {t(copied ? "desktop.pixel.copied" : "desktop.pixel.copy")}
                </button>
                {sheet && (
                  <button
                    type="button"
                    onClick={() =>
                      navigator
                        .share({ text: `${text}\n${URL}` })
                        .catch(() => {})
                    }
                    className={`${label} border border-[#141414] py-[7px]`}
                  >
                    {t("desktop.pixel.shareTo")}
                  </button>
                )}
                {!sheet &&
                  SHARE_TO.map(([name, href]) => (
                    <a
                      key={name}
                      href={href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={`${label} border border-[#141414] py-[7px] text-center hover:bg-[#141414] hover:text-[#f2efe8]`}
                    >
                      {name}
                    </a>
                  ))}
              </div>
            </div>
          </>
        ) : (
          <>
            <div className="flex items-start justify-between gap-4">
              <h2 className="text-[26px] font-bold leading-[1.05] tracking-[-0.02em]">
                {t(`desktop.pixel.hints.${round.kind}`)}
              </h2>
              <span className="text-[26px] font-bold leading-[1.05] tabular-nums text-[#141414]/25">
                {String(i + 1).padStart(2, "0")}/
                {String(rounds.length).padStart(2, "0")}
              </span>
            </div>
            <div className="relative mt-4">
              <svg
                width={W}
                height={H}
                viewBox={viewBox}
                // fills the column, down to a phone's width; same aspect
                onPointerDown={down}
                onPointerMove={onMove}
                onPointerUp={() => (drag.current = null)}
                style={{ background: "#faf8f3" }}
                className={`block h-auto w-full touch-none select-none outline outline-1 outline-[#141414] ${locked ? "" : "cursor-grab active:cursor-grabbing"}`}
                fontFamily={SANS}
              >
                <Scene round={round} v={v} locked={locked && !hidden} />
                {zt > 0 && <Grid f={[cx, cy]} z={z} opacity={zt} />}
                {locked && !hidden && last >= 0.5 && (
                  <Ruler a={pa} b={pb} z={z} />
                )}
              </svg>
              {!locked && (
                <span
                  style={{
                    width: `${(left / TIME) * 100}%`,
                    background: left <= 3 ? RED : INK,
                  }}
                  className="absolute bottom-[-5px] left-0 h-[3px]"
                />
              )}
            </div>
            <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
              <span className="flex items-baseline gap-3">
                {hidden ? null : locked ? (
                  <span
                    className="animate-[pp-fade_.4s_ease-out_both] text-[28px] font-bold leading-none tracking-[-0.02em] tabular-nums"
                    style={{ color: scoreInk(last) }}
                  >
                    {last < 0.5
                      ? t("desktop.pixel.perfect")
                      : t("desktop.pixel.off", { px: px(last) })}
                  </span>
                ) : (
                  <>
                    <span
                      className="w-[2ch] text-[28px] font-bold leading-none tabular-nums"
                      style={{ color: left <= 3 ? RED : INK }}
                    >
                      {String(Math.ceil(left)).padStart(2, "0")}
                    </span>
                    <span className={`${label} text-[#141414]/50`}>
                      {t("desktop.pixel.drag")}
                    </span>
                  </>
                )}
                {canZoom && !hidden && (
                  <button
                    type="button"
                    onClick={() => {
                      if (zoomed) play("zoomOut");
                      setZoomed(!zoomed);
                    }}
                    className={`${label} self-center border border-[#141414] px-2 py-1 hover:bg-[#141414] hover:text-[#f2efe8]`}
                  >
                    {zoomed
                      ? t("desktop.pixel.zoomOut")
                      : t("desktop.pixel.zoomIn", {
                          z: Math.round(zoomFor(last)),
                        })}
                  </button>
                )}
              </span>
              <button
                type="button"
                onClick={
                  reviewing ? () => setReview(null) : locked ? next : lock
                }
                className={btn}
              >
                {reviewing
                  ? t("desktop.pixel.back")
                  : !locked
                    ? t("desktop.pixel.lock")
                    : errs.length === rounds.length
                      ? t("desktop.pixel.score")
                      : t("desktop.pixel.next")}
              </button>
            </div>
          </>
        )}
      </div>
    </Window>
  );
};

export default PixelPerfect;
