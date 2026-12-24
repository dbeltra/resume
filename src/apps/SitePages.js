import React, { useEffect, useLayoutEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { JOB_CASES, JOB_LOGOS, JOB_STACKS, SKILLS } from "../data";
import { CASES } from "./Projects";
import About, { Typed } from "./about/Stack";

// The website shown inside the Browser app (and on phones), in a
// terminal's voice: dark, monospace, one purple accent, every page opening
// with a shell command. Styles: styles/about.css, under .site-term.

const PAGES = ["about", "experience", "skills", "contact"];
const ACCENT = "#b98ab9";
const num = (p) => `0${PAGES.indexOf(p) + 1}`;

// a page's top: its command, then its title typing in once you reach it
const Head = ({ page, cmd, title, children }) => {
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
    <header ref={ref} className="st-head">
      <p className="at-eyebrow">
        {`// ${num(page)} · `}
        {cmd}
      </p>
      <Typed
        as="h2"
        on={seen}
        text={title.toLowerCase()}
        className={seen ? "st-typed" : "st-hidden"}
      />
      {children}
    </header>
  );
};

// one row: a comment-style label on the left, content on the right
const Section = ({ label, children }) => (
  <section className="st-row">
    <h3 className="st-label">{`// ${label.toLowerCase()}`}</h3>
    <div className="reveal st-content">{children}</div>
  </section>
);

const Btn = ({ href, onClick, solid, children }) => {
  const cls = `at-btn ${solid ? "solid" : ""}`;
  if (onClick)
    return (
      <button type="button" onClick={onClick} className={cls}>
        {children}
      </button>
    );
  const external = href.startsWith("http");
  return (
    <a
      href={href}
      className={cls}
      {...(external && { target: "_blank", rel: "noopener noreferrer" })}
    >
      {children}
    </a>
  );
};

// CV, email, GitHub, LinkedIn
const Links = ({ onOpenCv, onOpenMail }) => (
  <div className="at-ctas st-tight">
    {onOpenCv && (
      <Btn solid onClick={onOpenCv}>
        CV.pdf ↓
      </Btn>
    )}
    <Btn onClick={onOpenMail} href="mailto:dbeltra@gmail.com">
      dbeltra@gmail.com
    </Btn>
    <Btn href="https://github.com/dbeltra">GitHub ↗</Btn>
    <Btn href="https://www.linkedin.com/in/dbeltra/">LinkedIn ↗</Btn>
  </div>
);

const skillName = (t, s) => (s.nameKey ? t(s.nameKey) : s.name);
const SKILL_GROUPS = [
  ["skillsLanguages", SKILLS.languages],
  ["skillsTools", SKILLS.tools],
  ["desktop.skills.title", SKILLS.ai],
];

// a job's case studies in the Projects window, by id
const CaseLinks = ({ ids, onOpenProject }) => {
  const { t, i18n } = useTranslation();
  if (!ids.length || !onOpenProject) return null;
  const lang = i18n.resolvedLanguage;
  return (
    <p className="st-cases">
      <span>{t("desktop.site.cases").toLowerCase()}</span>
      {ids.map((id) => {
        const c = CASES.find((x) => x.id === id);
        return (
          <button key={id} type="button" onClick={() => onOpenProject(id)}>
            {c.title[lang] || c.title.en} →
          </button>
        );
      })}
    </p>
  );
};

const Experience = ({ onOpenProject }) => {
  const { t } = useTranslation();
  const jobs = t("experienceExperiences", { returnObjects: true })
    .map((job, i) => ({
      ...job,
      stack: JOB_STACKS[i],
      cases: JOB_CASES[i],
      logo: JOB_LOGOS[i],
    }))
    .reverse(); // newest first
  return (
    <>
      <Head
        page="experience"
        cmd="$ cat ~/experience.log"
        title={t("experienceTitle")}
      />
      <div className="st-list">
        {jobs.map((j, i) => (
          <article key={j.company + j.dates} className="reveal st-job">
            <div className="st-when">
              <span className={i === 0 ? "st-now" : ""}>{j.dates}</span>
              <img src={j.logo} alt={j.company} loading="lazy" />
            </div>
            <div className="st-what">
              <h3>
                {j.title} <span>@</span> {j.company}
              </h3>
              <ul>
                {j.responsibilities.map((r) => (
                  <li key={r}>{r}</li>
                ))}
              </ul>
              <CaseLinks ids={j.cases} onOpenProject={onOpenProject} />
            </div>
            <ul className="st-stack" aria-label={t("desktop.site.stack")}>
              {j.stack.map((s) => (
                <li key={s}>{s}</li>
              ))}
            </ul>
          </article>
        ))}
      </div>
    </>
  );
};

const Skills = () => {
  const { t } = useTranslation();
  return (
    <>
      <Head page="skills" cmd="$ ls ~/skills" title={t("skillsTitle")} />
      {SKILL_GROUPS.map(([title, items]) => (
        <Section key={title} label={t(title)}>
          <ul className="st-skills">
            {items.map((s, i) => (
              <li
                key={s.name || s.nameKey}
                className="reveal"
                style={{ "--d": `${i * 40}ms` }}
              >
                {s.symbol ? (
                  <i aria-hidden="true" className="material-symbols-outlined">
                    {s.symbol}
                  </i>
                ) : (
                  <img
                    src={s.icon}
                    alt=""
                    // icons drawn in black would vanish on the dark page
                    className={s.iconClass ? "st-mono" : ""}
                  />
                )}
                {skillName(t, s)}
              </li>
            ))}
          </ul>
        </Section>
      ))}
    </>
  );
};

const Contact = ({ onOpenCv, onOpenMail }) => {
  const { t } = useTranslation();
  const rows = [
    ["LinkedIn", "in/dbeltra", "https://www.linkedin.com/in/dbeltra/"],
    ["GitHub", "github.com/dbeltra", "https://github.com/dbeltra"],
    [
      t("contactLocation"),
      `${t("contactLocationPlace")} · ${t("contactLocationText")}`,
    ],
  ];
  return (
    <>
      <Head page="contact" cmd="$ ./contact --help" title={t("contactTitle")}>
        <p className="at-body st-lead">
          {`// ${t("contactDescription", { returnObjects: true })[0]}`}
        </p>
      </Head>
      <Section label={t("contactEmail")}>
        <Links onOpenCv={onOpenCv} onOpenMail={onOpenMail} />
        <p className="at-body st-note">{t("contactEmailText")}</p>
      </Section>
      {rows.map(([label, value, href]) => (
        <Section key={label} label={label}>
          {href ? (
            <a
              href={href}
              target="_blank"
              rel="noopener noreferrer"
              className="st-link"
            >
              {value} ↗
            </a>
          ) : (
            <span className="st-value">{value}</span>
          )}
        </Section>
      ))}
      <p className="st-eof" aria-hidden="true">
        $ <i>▌</i>
      </p>
    </>
  );
};

// Site header: a prompt and the numbered menu, as paths. Used inside the
// Browser app.
export const SiteNav = ({ page, onGo }) => {
  const { t, i18n } = useTranslation();
  // the purple bar: one for the whole menu, sliding under the section you
  // read. Placed from the current label's box (offsets inside the nav), and
  // again whenever the nav resizes (a web font landing, another language).
  const nav = useRef(null);
  const [bar, setBar] = useState(null);
  useLayoutEffect(() => {
    const place = () => {
      const el = nav.current?.querySelector('[aria-current="page"] span');
      if (el)
        setBar({
          x: el.offsetLeft,
          y: el.offsetTop + el.offsetHeight + 5,
          w: el.offsetWidth,
        });
    };
    place();
    const ro = new ResizeObserver(place);
    ro.observe(nav.current);
    return () => ro.disconnect();
  }, [page, i18n.language]);
  return (
    // buttons reset text-transform, so `lowercase` goes on each of them.
    // Phones: the menu gets the whole row and scrolls sideways instead of
    // wrapping.
    <div className="sticky top-0 z-[4] flex items-center justify-between gap-x-6 border-b border-dashed border-white/15 bg-[#0b0c0e] px-3 py-1.5 font-mono text-[13px] text-[#e6e6e1] sm:px-10">
      <button
        type="button"
        onClick={() => onGo("about")}
        className="hidden min-h-[44px] text-left sm:block"
        style={{ color: ACCENT }}
      >
        ~/david-beltra
      </button>
      <nav
        ref={nav}
        aria-label={t("desktop.browser.site")}
        className="relative flex min-w-0 items-center overflow-x-auto whitespace-nowrap sm:gap-1"
      >
        {PAGES.map((p) => (
          <button
            key={p}
            type="button"
            aria-current={p === page ? "page" : undefined}
            onClick={() => onGo(p)}
            className={`min-h-[44px] flex-none px-2 lowercase transition-colors duration-300 sm:px-2.5 ${p === page ? "text-white" : "text-[#8a8a86] hover:text-white"}`}
          >
            <span>./{t(`desktop.pages.${p}`)}</span>
          </button>
        ))}
        {bar && (
          <span
            aria-hidden="true"
            className="pointer-events-none absolute left-0 top-0 h-0.5 transition-[transform,width] duration-500 ease-[cubic-bezier(0.2,0.7,0.2,1)] motion-reduce:transition-none"
            style={{
              width: bar.w,
              transform: `translate(${bar.x}px, ${bar.y}px)`,
              background: ACCENT,
            }}
          />
        )}
      </nav>
    </div>
  );
};

const PAGE_COMPONENTS = {
  about: About,
  experience: Experience,
  skills: Skills,
  contact: Contact,
};

// One page, every section in order; the menu scrolls to them (Browser.js
// finds each by its data-page).
export const SitePage = (callbacks) => (
  <div className="site-term">
    {PAGES.map((p) => {
      const Page = PAGE_COMPONENTS[p];
      return (
        <div key={p} data-page={p}>
          <Page {...callbacks} />
        </div>
      );
    })}
  </div>
);
