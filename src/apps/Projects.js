import React, { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import Window from "../components/Window";
import SecurityHub, { HubDiagram, COPY as hubCopy } from "./projects/hub";
import Shop, { COPY as shopCopy } from "./projects/shop";
import Mq, { Wiring, COPY as mqCopy } from "./projects/mq";
import Sites, { COPY as sitesCopy } from "./projects/sites";
import Cli, { Mesh, COPY as cliCopy } from "./projects/cli";
import Procurement, {
  Compare,
  COPY as procurementCopy,
} from "./projects/procurement";
import Builder, { Schedule, COPY as builderCopy } from "./projects/builder";
import Sitges, { COPY as sitgesCopy } from "./projects/sitges";
import Bbf, { COPY as bbfCopy } from "./projects/bbf";
import Learnings, {
  Capture,
  COPY as learningsCopy,
} from "./projects/learnings";
import SprintAgent, { Sprint, COPY as sprintCopy } from "./projects/sprint";
import Autopractik, {
  Cancel,
  COPY as autopractikCopy,
} from "./projects/autopractik";
import ShopShot from "../assets/images/archive/shop-2020.jpg";
import SitesShot from "../assets/images/archive/pep-2019.jpg";
import SitgesShot from "../assets/images/sitges/schedule.jpg";
import SitgesPlan from "../assets/images/sitges/plan.jpg";
import BbfShot from "../assets/images/bbf/rating.jpg";
import BbfFilter from "../assets/images/bbf/filter.jpg";
import { brand } from "./projects/ui";
import { pattern } from "./projects/pattern";

// Case studies of past work. That code is closed source, so the snippets are
// rewritten and simplified for this page, never copied from the real repos.

// each company's brand colour, sampled from its logo: a card's hover
// underline and the case headers. Autopractik takes Ancora Dual's blue
const ACCENT = {
  "011h": "#3b683a",
  planck: "#a868e8",
  pep: "#03aa4b",
  ancora: "#297ffa",
  side: "#f0a35e",
};

const ALL = {
  en: "All projects",
  es: "Todos los proyectos",
  ca: "Tots els projectes",
};

const NEXT = { en: "Next", es: "Siguiente", ca: "Següent" };
const PREV = { en: "Previous", es: "Anterior", ca: "Anterior" };

// the chips on a card and the gallery's filters; work and personal come
// from c.side rather than from the tags
const TAGS = {
  all: { en: "All", es: "Todo", ca: "Tot" },
  work: { en: "Work", es: "Trabajo", ca: "Feina" },
  personal: { en: "Personal", es: "Personales", ca: "Personals" },
  back: { en: "Backend", es: "Backend", ca: "Backend" },
  front: { en: "Frontend", es: "Frontend", ca: "Frontend" },
  ai: { en: "AI", es: "IA", ca: "IA" },
};

// newest first. `Thumb` is the case's own diagram or mock, shrunk for its
// card; `img` a screenshot instead, `phones` two
// phone screenshots, kept small since they're only 369px wide
export const CASES = [
  {
    id: "sprint",
    glow: ["#9b540e", "#ff6a2b", "#f2b8c6"],
    props: { start: 3 },
    look: { w: 560, zoom: 0.7 },
    copy: sprintCopy,
    tags: ["ai", "front"],
    co: "011h",
    Thumb: Sprint,
    title: {
      en: "Sprint agent",
      es: "Agente de sprint",
      ca: "Agent de sprint",
    },
    sub: "011h · Claude Code · 2026",
    Body: SprintAgent,
  },
  {
    id: "builder",
    glow: ["#3e473d", "#5f8f4e", "#c9d8a8"],
    props: { slip: true },
    look: { w: 560, zoom: 0.7 },
    copy: builderCopy,
    tags: ["back"],
    co: "011h",
    Thumb: Schedule,
    title: { en: "Builder", es: "Builder", ca: "Builder" },
    sub: "011h · FastAPI · 2026",
    Body: Builder,
  },
  {
    id: "learnings",
    glow: ["#7ccbdc", "#93c2e4", "#f3d3b5"],
    props: { start: 3 },
    look: { w: 560, zoom: 0.72 },
    copy: learningsCopy,
    tags: ["ai", "back"],
    co: "011h",
    Thumb: Capture,
    title: {
      en: "Site learnings",
      es: "Lecciones de obra",
      ca: "Lliçons d’obra",
    },
    sub: "011h · AI · 2026",
    Body: Learnings,
  },
  {
    id: "procurement",
    glow: ["#959da8", "#8b6cd9", "#f0a3c0"],
    props: {},
    look: { w: 700, zoom: 0.7, pad: 16 },
    copy: procurementCopy,
    tags: ["back", "ai"],
    co: "011h",
    Thumb: Compare,
    title: { en: "Procurement", es: "Compras", ca: "Compres" },
    sub: "011h · FastAPI · 2025–26",
    Body: Procurement,
  },
  {
    id: "hub",
    glow: ["#506158", "#a868e8", "#5ab0ff"],
    props: {},
    look: { w: 640, zoom: 0.85 },
    copy: hubCopy,
    tags: ["back"],
    co: "planck",
    Thumb: HubDiagram,
    title: { en: "Security Hub", es: "Security Hub", ca: "Security Hub" },
    sub: "Planck · Rust · 2024",
    Body: SecurityHub,
  },
  {
    id: "cli",
    glow: ["#6a6845", "#03aa4b", "#9be3b5"],
    props: {},
    look: { w: 560, zoom: 0.62 },
    copy: cliCopy,
    tags: ["back"],
    co: "pep",
    Thumb: Mesh,
    title: {
      en: "Admin CLI",
      es: "CLI de administración",
      ca: "CLI d’administració",
    },
    sub: "p≡p · Python · 2020–22",
    Body: Cli,
  },
  {
    id: "mq",
    glow: ["#7b818c", "#7fb7d9", "#5d7c99"],
    props: {},
    look: { w: 640, zoom: 0.85 },
    copy: mqCopy,
    tags: ["back"],
    co: "pep",
    Thumb: Wiring,
    title: {
      en: "Financial messaging",
      es: "Mensajería financiera",
      ca: "Missatgeria financera",
    },
    sub: "p≡p · MQ · 2020–22",
    Body: Mq,
  },
  {
    id: "shop",
    glow: ["#ac7156", "#d6453d", "#f5a07a"],
    copy: shopCopy,
    tags: ["back", "front"],
    co: "pep",
    img: ShopShot,
    title: {
      en: "Licence shop",
      es: "Tienda de licencias",
      ca: "Botiga de llicències",
    },
    sub: "p≡p · Django · 2019–22",
    Body: Shop,
  },
  {
    id: "sites",
    glow: ["#869b90", "#4cc27c", "#c3e6cf"],
    copy: sitesCopy,
    tags: ["front"],
    co: "pep",
    img: SitesShot,
    title: {
      en: "Company websites",
      es: "Webs de empresa",
      ca: "Webs d’empresa",
    },
    sub: "p≡p · Mezzanine · 2018–24",
    Body: Sites,
  },
  {
    id: "autopractik",
    glow: ["#874926", "#297ffa", "#8fd0ff"],
    props: {},
    look: { w: 390, zoom: 0.72 },
    copy: autopractikCopy,
    tags: ["back", "front"],
    co: "ancora",
    Thumb: Cancel,
    title: {
      en: "Autopractik",
      es: "Autopractik",
      ca: "Autopractik",
    },
    sub: "Ancora · Django · 2016–18",
    Body: Autopractik,
  },
  // side projects, after the work, newest first
  {
    id: "sitges",
    glow: ["#936c51", "#f0a35e", "#f6c7d0"],
    copy: sitgesCopy,
    tags: ["front"],
    co: "side",
    phones: [SitgesShot, SitgesPlan],
    title: {
      en: "Sitges planner",
      es: "Planificador Sitges",
      ca: "Planificador Sitges",
    },
    sub: "PWA · 2026",
    Body: Sitges,
    side: true,
  },
  {
    id: "bbf",
    glow: ["#58360a", "#e0a21b", "#f4d58d"],
    copy: bbfCopy,
    tags: ["front"],
    co: "side",
    phones: [BbfShot, BbfFilter],
    title: {
      en: "Beer festival list",
      es: "Lista de cervezas",
      ca: "Llista de cerveses",
    },
    sub: "PWA · 2026",
    Body: Bbf,
    side: true,
  },
];

const label = (o, lang) => o[lang] || o.en;

// a case's art, drawn from its id and colours: behind its preview, and alone
// as the band across the top of its page. Its pixels stay crisp when scaled
// up (image-rendering: pixelated where it’s used); the base colour shows while
// it paints or where it can't
const glow = (c) => {
  const art = pattern(c.id, c.glow);
  return {
    background: art
      ? `${art} center / cover no-repeat, ${c.glow[0]}`
      : c.glow[0],
  };
};

// a case's preview on the cover: its mock, screenshot or phones floating
// on its glow
const Art = ({ c, wide }) => {
  // a mock shrinks further when its frame is too narrow for it, so it's
  // never cut off on either side
  const frame = useRef(null);
  const [fit, setFit] = useState(c.look?.zoom);
  useEffect(() => {
    const el = frame.current;
    if (!c.look || !el || !window.ResizeObserver) return;
    const ro = new ResizeObserver(() =>
      setFit(Math.min(c.look.zoom, (el.clientWidth * 0.86) / c.look.w)),
    );
    ro.observe(el);
    return () => ro.disconnect();
  }, [c.look]);
  return (
    <div
      style={glow(c)}
      ref={frame}
      className={`relative flex items-center justify-center overflow-hidden rounded-[20px] ring-p-fg/80 ring-offset-2 ring-offset-[#f4f2ee] [container-type:size] [image-rendering:pixelated] group-has-[:focus-visible]:ring-2 ${wide ? "aspect-[16/10]" : "aspect-[4/5]"}`}
    >
      <div className="flex max-w-[86%] justify-center transition duration-700 [transition-timing-function:var(--ease-out)] group-hover:scale-[1.035]">
        {c.phones ? (
          c.phones.map((src, i) => (
            <img
              key={src}
              src={src}
              alt=""
              loading="lazy"
              className={`w-[118px] rounded-[16px] border-[3px] border-black/80 shadow-[0_18px_40px_rgba(0,0,0,0.4)] ${i ? "-ml-6 mt-6 rotate-[5deg]" : "rotate-[-5deg]"}`}
            />
          ))
        ) : c.img ? (
          <img
            src={c.img}
            alt=""
            loading="lazy"
            className={`aspect-[16/10] max-h-[78cqh] w-[440px] max-w-full rounded-lg object-cover object-top shadow-[0_18px_50px_rgba(0,0,0,0.35)]`}
          />
        ) : (
          // the mock as a small window: laid out `w` wide, shrunk by
          // `zoom` (or more, to fit), shifted up by y to its best part
          <div className="thumb max-h-[80cqh] max-w-full overflow-hidden rounded-xl bg-p-sunk shadow-[0_18px_50px_rgba(0,0,0,0.3)]">
            {/* ponytail: the live mock, inert so it stays out of the tab order */}
            <div
              aria-hidden="true"
              inert=""
              style={{
                width: c.look.w,
                zoom: fit,
                marginTop: -(c.look.y || 0),
                padding: c.look.pad,
              }}
              className="pointer-events-none text-p-body"
            >
              <c.Thumb {...c.props} />
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

// the cover's table: its heading and columns
const HEAD = {
  en: "Ten years of work, newest first",
  es: "Diez años de trabajo, lo más reciente primero",
  ca: "Deu anys de feina, el més recent primer",
};
const COLS = {
  years: { en: "Years", es: "Años", ca: "Anys" },
  project: { en: "Project", es: "Proyecto", ca: "Projecte" },
  made: { en: "Made at", es: "Hecho en", ca: "Fet a" },
  stack: { en: "Built with", es: "Hecho con", ca: "Fet amb" },
};
const SIDE = { en: "Side project", es: "Personal", ca: "Personal" };

// "p≡p · Django · 2019–22" is company, stack, years; a side project's sub
// has no company
const facts = (c, lang) => {
  const parts = c.sub.split(" · ");
  const years = parts.pop();
  const stack = parts.pop();
  return { years, stack, co: c.side ? label(SIDE, lang) : parts[0] };
};

// one project as a row of the index, like a CV's table of work: years,
// name, where and with what. The rows not hovered fade back
const Row = ({ c, n, lang, dim, onOpen, onHot }) => {
  const f = facts(c, lang);
  return (
    <button
      type="button"
      onClick={onOpen}
      onMouseEnter={onHot}
      onFocus={onHot}
      className={`group grid w-full grid-cols-[4.5rem_1fr_1.5rem] items-center gap-x-3 border-b border-p-fg/10 py-2.5 text-left outline-none transition-opacity duration-300 focus-visible:bg-white/60 md:h-11 md:grid-cols-[2rem_5.5rem_1fr_8rem_9rem_1.5rem] md:py-0 ${dim ? "opacity-40" : ""}`}
    >
      <span className="hidden font-mono text-[11px] text-p-muted md:block">
        {String(n).padStart(2, "0")}
      </span>
      <span className="font-mono text-[12px] text-p-body">{f.years}</span>
      <span className="min-w-0">
        <span className="block truncate text-[19px] font-light tracking-tight text-p-fg">
          {label(c.title, lang)}
        </span>
        {/* on a phone the where and with what go under the name */}
        <span className="block text-[11px] text-p-muted md:hidden">
          {brand(`${f.co} · ${f.stack}`)}
        </span>
      </span>
      <span className="hidden items-center gap-2 text-[12px] text-p-body md:flex">
        <span
          className="size-[7px] flex-none rounded-full"
          style={{ background: ACCENT[c.co] }}
        />
        {brand(f.co)}
      </span>
      <span className="hidden text-[12px] text-p-muted md:block">
        {f.stack}
      </span>
      <span className="text-p-fg opacity-0 transition duration-300 [transition-timing-function:var(--ease-out)] group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:opacity-100 group-focus-visible:opacity-100">
        ↗
      </span>
    </button>
  );
};

// the hovered project's live mock, following the pointer beside its row,
// with the pitch's first sentence under it
const Peek = ({ c, at, lang }) => {
  const copy = c.copy[lang] || c.copy.en;
  return (
    <div
      aria-hidden="true"
      style={{ transform: `translate3d(${at.x}px, ${at.y}px, 0)` }}
      className="pointer-events-none absolute left-0 top-0 z-[5] hidden w-[340px] rounded-[24px] bg-white p-1.5 shadow-[0_24px_60px_rgba(0,0,0,0.25)] transition-transform duration-200 ease-out md:block"
    >
      <Art key={c.id} c={c} wide />
      <p className="mx-2 mb-1.5 mt-2 line-clamp-2 text-[12px] leading-snug text-p-body">
        {copy.pitch.split(/(?<=[.!?])\s/)[0]}
      </p>
    </div>
  );
};

const Projects = ({ win, tab }) => {
  const { t, i18n } = useTranslation();
  const lang = i18n.resolvedLanguage;
  // null is the cover with every project on it
  const [id, setId] = useState(null);
  const [filter, setFilter] = useState("all");
  const shown = CASES.filter((c) =>
    filter === "all"
      ? true
      : filter === "work"
        ? !c.side
        : filter === "personal"
          ? c.side
          : c.tags.includes(filter),
  );
  // a link elsewhere on the site can open a given case study, or "all"
  useEffect(() => {
    if (tab === "all") setId(null);
    else if (CASES.some((c) => c.id === tab)) setId(tab);
  }, [tab]);
  const open = CASES.find((c) => c.id === id);
  // the project under the pointer (or keyboard focus) and where its
  // preview sits, kept inside the table
  const [hot, setHot] = useState(null);
  const [spot, setSpot] = useState({ x: 0, y: 0 });
  const table = useRef(null);
  const row = useRef(null);
  // the preview follows the pointer across, but sits under the hot row (over
  // it near the bottom) so the row itself is never hidden, and
  // never over the heading
  // ponytail: 280 is the preview's height at 340 wide, measure it if it changes
  const place = (x) => {
    const r = row.current;
    if (!r) return;
    const below = r.offsetTop + r.offsetHeight + 8;
    setSpot({
      x: Math.min(Math.max(0, x - 170), table.current.clientWidth - 340),
      y:
        below + 280 > table.current.clientHeight && r.offsetTop >= 288
          ? r.offsetTop - 288
          : below,
    });
  };
  const at = CASES.indexOf(open);
  const next = open && CASES[(at + 1) % CASES.length];
  const prev = open && CASES[(at - 1 + CASES.length) % CASES.length];

  return (
    <Window
      {...win}
      label={t("desktop.apps.projects")}
      rect={{ w: 980, h: 700 }}
      className="border border-[#343741] bg-[#1e2026] text-ink-text"
      barClassName="h-11 border-b border-[#343741] bg-[#262932]"
      toolbar={
        <span className="pointer-events-none absolute inset-x-0 text-center text-[13px] font-semibold">
          {t("desktop.apps.projects")}
        </span>
      }
    >
      {!open ? (
        <div className="proj min-h-0 flex-1 overflow-y-auto bg-[#f4f2ee] px-5 pt-4 text-p-fg sm:px-8">
          <div className="mx-auto max-w-[1000px] pb-6 pt-4">
            <div className="mb-5 flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
              <h2 className="text-[28px] font-light leading-tight tracking-tight sm:text-[34px]">
                {label(HEAD, lang)}
              </h2>
              <span className="font-mono text-[11px] text-p-muted">
                {shown.length} · 2016–2026
              </span>
            </div>
            <div
              ref={table}
              className="relative"
              onMouseMove={(e) => {
                const r = table.current.getBoundingClientRect();
                place(e.clientX - r.left);
              }}
              onMouseLeave={() => setHot(null)}
              onBlur={(e) =>
                !e.currentTarget.contains(e.relatedTarget) && setHot(null)
              }
            >
              <div className="hidden grid-cols-[2rem_5.5rem_1fr_8rem_9rem_1.5rem] gap-x-3 border-b border-p-fg pb-2 text-[10px] font-semibold uppercase tracking-[0.08em] text-p-muted md:grid">
                <span>№</span>
                <span>{label(COLS.years, lang)}</span>
                <span>{label(COLS.project, lang)}</span>
                <span>{label(COLS.made, lang)}</span>
                <span>{label(COLS.stack, lang)}</span>
              </div>
              {shown.map((c, i) => (
                <Row
                  key={c.id}
                  c={c}
                  n={i + 1}
                  lang={lang}
                  dim={hot && hot !== c.id}
                  onOpen={() => setId(c.id)}
                  onHot={(e) => {
                    setHot(c.id);
                    row.current = e.currentTarget;
                    // keyboard focus has no pointer: sit mid-row
                    if (!e.currentTarget.matches(":hover"))
                      place(e.currentTarget.clientWidth * 0.5);
                  }}
                />
              ))}
              {hot && (
                <Peek
                  c={CASES.find((c) => c.id === hot)}
                  at={spot}
                  lang={lang}
                />
              )}
            </div>
          </div>
          {/* floating filters, like the wall's own menu */}
          <div className="sticky bottom-4 z-10 mx-auto mb-4 mt-2 flex w-fit max-w-full flex-wrap justify-center gap-1 rounded-xl bg-white p-1.5 shadow-[0_8px_30px_rgba(0,0,0,0.18)] sm:flex-nowrap">
            {Object.keys(TAGS).map((f) => (
              <button
                key={f}
                type="button"
                aria-pressed={filter === f}
                onClick={() => setFilter(f)}
                className={`flex-none rounded-lg bg-[#f0eee9] bg-[linear-gradient(#17151f,#17151f)] bg-left bg-no-repeat px-2.5 py-1.5 text-[11px] font-bold uppercase tracking-wide transition-[background-size,color] duration-300 [transition-timing-function:var(--ease-io)] sm:px-3 ${filter === f ? "bg-[length:100%_100%] text-white" : "bg-[length:0%_100%] text-[#17151f] hover:bg-[#e4e1da]"}`}
              >
                {label(TAGS[f], lang)}
              </button>
            ))}
          </div>
        </div>
      ) : (
        // keyed so a new case starts at the top
        <div
          key={id}
          className="proj case-in min-h-0 flex-1 overflow-y-auto bg-[#f4f2ee] text-p-fg"
          style={{ "--accent": ACCENT[open.co] }}
        >
          {/* back to the wall, floating like its filter bar */}
          <div className="sticky top-3 z-10 h-0 px-3">
            <button
              type="button"
              onClick={() => setId(null)}
              className="rounded-lg bg-white px-3 py-1.5 text-[11px] font-bold uppercase tracking-wide text-[#17151f] shadow-[0_6px_20px_rgba(0,0,0,0.15)] hover:bg-[#f0eee9]"
            >
              ← {label(ALL, lang)}
            </button>
          </div>
          {/* the case's glow, edge to edge, as its cover */}
          {/* the glow kept at a card's 16:10 and cropped to a band, so it
              isn't stretched */}
          <div className="relative h-[180px] overflow-hidden sm:h-[320px]">
            <div
              style={glow(open)}
              className="absolute inset-x-0 top-1/2 aspect-[16/10] -translate-y-1/2 [image-rendering:pixelated]"
            />
          </div>
          <div className="relative mx-auto -mt-20 max-w-[880px] rounded-t-[24px] bg-[#f4f2ee] sm:-mt-48">
            <open.Body />
          </div>
          {/* the cases either side, newest to oldest and round */}
          <nav className="mx-6 grid gap-4 border-t border-p-fg/10 pb-12 pt-5 sm:grid-cols-2 md:mx-auto md:max-w-[672px]">
            {[
              [prev, PREV, "←"],
              [next, NEXT, "→"],
            ].map(([c, word, arrow], i) => (
              <button
                key={word.en}
                type="button"
                onClick={() => setId(c.id)}
                className={`group flex flex-col gap-1 ${i ? "sm:items-end sm:text-right" : "items-start text-left"}`}
              >
                <span className="text-[11px] font-medium uppercase tracking-[0.08em] text-p-muted">
                  {label(word, lang)}
                </span>
                <span className="text-[24px] font-light leading-tight tracking-tight text-p-fg">
                  {!i && (
                    <span className="mr-1 inline-block transition-transform duration-300 [transition-timing-function:var(--ease-out)] group-hover:-translate-x-1">
                      {arrow}
                    </span>
                  )}
                  <span className="group-hover:underline group-hover:decoration-1 group-hover:underline-offset-4">
                    {label(c.title, lang)}
                  </span>
                  {!!i && (
                    <span className="ml-1 inline-block transition-transform duration-300 [transition-timing-function:var(--ease-out)] group-hover:translate-x-1">
                      {arrow}
                    </span>
                  )}
                </span>
              </button>
            ))}
          </nav>
        </div>
      )}
    </Window>
  );
};

export default Projects;
