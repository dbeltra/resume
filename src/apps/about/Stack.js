import React, { useEffect, useLayoutEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { clamp, phase } from "./phase";
import { prefersReducedMotion } from "../../components/genie";
import { squash, useBugs } from "../../bugs";

// The About page, in a terminal's voice: an exploded view of the stack I
// build (3D, driven by scroll), then twelve years month by month, then the
// things I'm proud of. Styles: styles/about.css (under .site-term).

const ACCENT = "#b98ab9";
const PROUD = ["hub", "builder", "learnings"]; // case study ids, in order

// the element that scrolls this page: the Browser window's body, or the page
const scrollerOf = (el) => {
  for (let p = el?.parentElement; p; p = p.parentElement)
    if (/(auto|scroll)/.test(getComputedStyle(p).overflowY)) return p;
  return null;
};
// the sticky site menu at the top of the scroller, if there is one
const menuHeight = (sc) => {
  const first = sc?.firstElementChild;
  return first && getComputedStyle(first).position === "sticky"
    ? first.offsetHeight
    : 0;
};

// a heading that types itself in when its step comes up
export const Typed = ({ as: Tag, on, text, className, id }) => {
  const [shown, setShown] = useState(text);
  useEffect(() => {
    if (!on || prefersReducedMotion()) return setShown(text);
    let n = 0;
    setShown("");
    const id = setInterval(() => {
      setShown(text.slice(0, ++n));
      if (n >= text.length) clearInterval(id);
    }, 40);
    return () => clearInterval(id);
  }, [on, text]);
  return (
    <Tag id={id} className={className} aria-label={text}>
      <span aria-hidden="true">{shown}</span>
    </Tag>
  );
};

// an h2 that types itself in the first time it scrolls into view
export const TypedOnView = ({ text, id }) => {
  const ref = useRef(null);
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    const io = new IntersectionObserver(
      ([e]) => e.isIntersecting && (setSeen(true), io.disconnect()),
      { threshold: 0.4 },
    );
    io.observe(ref.current);
    return () => io.disconnect();
  }, []);
  return (
    <div ref={ref}>
      <Typed
        as="h2"
        id={id}
        on={seen}
        text={text}
        className={seen ? "st-typed" : "st-hidden"}
      />
    </div>
  );
};

const Exploded = () => {
  const { t } = useTranslation();
  const bugs = useBugs();
  const s = t("desktop.stack", { returnObjects: true });
  const layers = s.layers;
  const stage = useRef(null);
  const canvas = useRef(null);
  const labels = useRef([]);
  const [box, setBox] = useState({ top: 0, height: 0 });
  const [step, setStep] = useState(0);
  const [moved, setMoved] = useState(false);

  // 0 → 1 over the stage, measured against the scroller under its menu
  const progress = () => {
    const el = stage.current;
    if (!el || !box.height) return 0;
    const sc = scrollerOf(el);
    const top = (sc ? sc.getBoundingClientRect().top : 0) + box.top;
    const r = el.getBoundingClientRect();
    return clamp((top - r.top) / (r.height - box.height));
  };
  const progressRef = useRef(progress);
  progressRef.current = progress;

  // the stage's frame: the scroller's height below the menu, kept current
  useLayoutEffect(() => {
    const sc = scrollerOf(stage.current);
    const measure = () => {
      const top = menuHeight(sc);
      const height = (sc ? sc.clientHeight : window.innerHeight) - top;
      setBox((b) =>
        b.top === top && b.height === height ? b : { top, height },
      );
    };
    measure();
    const ro = new ResizeObserver(measure);
    if (sc) ro.observe(sc);
    window.addEventListener("resize", measure);
    return () => {
      ro.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, []);

  // the words follow the scroll
  useEffect(() => {
    const sc = scrollerOf(stage.current) || window;
    const onScroll = () => {
      const p = progressRef.current();
      setStep(phase(p, layers.length).step);
      setMoved(p > 0.03);
    };
    onScroll();
    sc.addEventListener("scroll", onScroll, { passive: true });
    return () => sc.removeEventListener("scroll", onScroll);
  }, [layers.length]);

  // the 3D, loaded only where WebGL is (so not in tests)
  useEffect(() => {
    if (!window.WebGLRenderingContext) return;
    let stop, gone;
    import("./scene").then(({ createScene }) =>
      createScene({
        canvas: canvas.current,
        labels: labels.current,
        accent: ACCENT,
        getProgress: () => progressRef.current(),
        reduced: prefersReducedMotion(),
      }).then((dispose) => (gone ? dispose() : (stop = dispose))),
    );
    return () => {
      gone = true;
      stop?.();
    };
  }, []);

  const role = t("aboutRole");
  const steps = [
    {
      eyebrow: "$ whoami",
      title: "David\nBeltrà",
      big: true,
      body: (
        <>
          {"// "}
          {bugs.live("typo") ? (
            // bug bounty: a typo you can fix by clicking it
            <>
              {role.replace(/Engineer$/, "")}
              <button
                type="button"
                onClick={() => squash("typo")}
                className="cursor-text"
              >
                Enginer
              </button>
            </>
          ) : (
            role
          )}
          {`, ${t("contactLocationPlace")}, ${s.since}.\n// ${s.intro}`}
        </>
      ),
    },
    ...layers.map((l, i) => ({
      eyebrow: `// ${s.layer} 0${i + 1}/0${layers.length}`,
      title: l.name,
      body: l.what,
      where: l.where,
    })),
    {
      eyebrow: "$ echo $OWNER",
      title: s.ownerTitle,
      body: `// ${s.ownerBody}`,
    },
  ];

  return (
    <section
      ref={stage}
      className="at-stage"
      style={{ height: box.height * 7.6 || undefined }}
    >
      <div
        className="at-sticky"
        style={{ top: box.top, height: box.height || undefined }}
      >
        <canvas ref={canvas} aria-hidden="true" />
        <div aria-hidden="true">
          {layers.map((l, i) => (
            <span
              key={l.name}
              ref={(el) => (labels.current[i] = el)}
              className="at-label"
            >
              {`0${i + 1}_${l.name.replace(/\W+/g, "_")}`}
            </span>
          ))}
        </div>
        <div className="at-panel">
          {steps.map((st, i) => (
            <div
              key={i}
              className={`at-step ${i === step ? "at-on" : i < step ? "at-after" : ""}`}
              aria-hidden={i !== step}
            >
              <p className="at-eyebrow">{st.eyebrow}</p>
              <Typed
                as={st.big ? "h1" : "h2"}
                on={i === step}
                text={st.title}
              />
              <p className="at-body">{st.body}</p>
              {st.where && (
                <ul className="at-tree">
                  {st.where.map(([who, what]) => (
                    <li key={who}>
                      <b>{who}</b>
                      <span>{what}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          ))}
        </div>
        <p className="at-progress" aria-hidden="true">
          [<b>{String(step + 1).padStart(2, "0")}</b>/
          {String(steps.length).padStart(2, "0")}]
        </p>
        <p
          className="at-hint"
          aria-hidden="true"
          style={{ opacity: moved ? 0 : 1 }}
        >
          {s.hint}
        </p>
      </div>
    </section>
  );
};

// each square a month, Jan 2014 → Dec 2026, coloured by where I was
const WHERE = [
  [2014.25, ""],
  [2018.5, "a"],
  [2025, "p"],
  [Infinity, "h"],
];
const NOW = 2026 + 11 / 12;
const YEARS = Array.from({ length: 13 }, (_, i) => 2014 + i);

const Months = () => {
  const { t, i18n } = useTranslation();
  const s = t("desktop.stack", { returnObjects: true });
  const grid = useRef(null);
  const [lit, setLit] = useState(false);
  const [tip, setTip] = useState("");
  useEffect(() => {
    const io = new IntersectionObserver(
      ([e]) => e.isIntersecting && (setLit(true), io.disconnect()),
      { threshold: 0.3 },
    );
    io.observe(grid.current);
    return () => io.disconnect();
  }, []);
  const month = new Intl.DateTimeFormat(i18n.resolvedLanguage, {
    month: "short",
  });
  const legend = { a: s.legend[0], p: s.legend[1], h: s.legend[2] };
  return (
    <section className="at-sec" aria-labelledby="at-log">
      <div className="at-head">
        <div>
          <p className="at-eyebrow">$ git log --since=2014</p>
          <TypedOnView id="at-log" text={s.logTitle} />
        </div>
        <small>{s.logNote}</small>
      </div>
      <div
        ref={grid}
        className={`at-months ${lit ? "in" : ""}`}
        onPointerLeave={() => setTip("")}
        aria-hidden="true"
      >
        {YEARS.map((y, yi) => (
          <div key={y} className="at-year">
            {Array.from({ length: 12 }, (_, m) => {
              const at = y + m / 12;
              const [, who] = WHERE.find(([end]) => at < end);
              const date = month.format(new Date(y, m, 1)).replace(".", "");
              return (
                <i
                  key={m}
                  className={`${who} ${Math.abs(at - NOW) < 0.01 ? "now" : ""}`}
                  style={{ "--n": yi * 12 + m }}
                  onPointerEnter={() =>
                    setTip(
                      `commit ${date} ${y} · ${who ? legend[who].split(" · ")[0] : s.notYet}`,
                    )
                  }
                />
              );
            })}
            <span>{y}</span>
          </div>
        ))}
      </div>
      <p className="at-tip" aria-live="polite">
        {tip}
      </p>
      <ul className="at-legend">
        {["a", "p", "h"].map((k) => (
          <li key={k}>
            <i className={k} />
            {legend[k]}
          </li>
        ))}
      </ul>
    </section>
  );
};

const Proud = ({ onOpenProject }) => {
  const { t } = useTranslation();
  const s = t("desktop.stack", { returnObjects: true });
  return (
    <section className="at-sec" aria-labelledby="at-proud">
      <div className="at-head">
        <div>
          <p className="at-eyebrow">$ ls ~/proud-of</p>
          <TypedOnView id="at-proud" text={s.proudTitle} />
        </div>
      </div>
      <ul className="at-proud">
        {s.proud.map((x, i) => (
          <li key={PROUD[i]}>
            <button type="button" onClick={() => onOpenProject?.(PROUD[i])}>
              <small>{x.meta}</small>
              <b>{x.title}</b>
              <em aria-hidden="true">→</em>
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
};

const About = ({ onOpenProject, onOpenCv }) => {
  const { t } = useTranslation();
  return (
    <div>
      <Exploded />
      <div className="at-rest">
        <Months />
        <Proud onOpenProject={onOpenProject} />
        <div className="at-ctas">
          {onOpenProject && (
            <button
              type="button"
              className="at-btn solid"
              onClick={() => onOpenProject("all")}
            >
              {t("desktop.site.seeProjects")} →
            </button>
          )}
          {onOpenCv && (
            <button type="button" className="at-btn" onClick={onOpenCv}>
              CV.pdf ↓
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default About;
