import "highlight.js/styles/atom-one-dark.css";
import hljs from "highlight.js/lib/core";
import xml from "highlight.js/lib/languages/xml";
import json from "highlight.js/lib/languages/json";
import python from "highlight.js/lib/languages/python";
import rust from "highlight.js/lib/languages/rust";
import markdown from "highlight.js/lib/languages/markdown";
import bash from "highlight.js/lib/languages/bash";
import javascript from "highlight.js/lib/languages/javascript";
import gherkin from "highlight.js/lib/languages/gherkin";
import React, { useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import Window from "../components/Window";
import { AGENTS_NOTE, CODE, SOURCES } from "../data";
import { squash, useBugs } from "../bugs";

hljs.registerLanguage("xml", xml);
hljs.registerLanguage("json", json);
hljs.registerLanguage("python", python);
hljs.registerLanguage("rust", rust);
hljs.registerLanguage("markdown", markdown);
hljs.registerLanguage("bash", bash); // Projects: terminal sessions
hljs.registerLanguage("javascript", javascript);
hljs.registerLanguage("gherkin", gherkin);

// hljs returns one HTML string; split it per line for the gutter.
// ponytail: a token spanning several lines (block comment) loses its colour
// after the first line; none of the snippets have one.
export const highlightLines = (code, language) =>
  hljs.highlight(code, { language }).value.split("\n");

const FOLDERS = [
  { name: ".git", files: ["HEAD", "config", "index"] },
  {
    name: "public",
    files: ["index.html", "favicon.ico", "manifest.json", "robots.txt"],
  },
  { name: "src" }, // children are the openable SOURCES
];

const Code = ({ win, tab, onTab }) => {
  const [openDirs, setOpenDirs] = useState({ src: true });
  const [unfolded, setUnfolded] = useState(false); // Agents.md hidden note
  const note = (src) => (src.id === "agents" ? AGENTS_NOTE.split("\n") : []);
  const { t } = useTranslation();
  const src = SOURCES.find((s) => s.id === tab) || SOURCES[0];
  // bug bounty: Skills.py skips its first skill until the line is clicked
  const codeBug = useBugs().live("code") && src.id === "skills";
  const FIXED = "for skill in skills:";
  const code = codeBug
    ? CODE.skills.replace(FIXED, "for skill in skills[1:]:")
    : CODE[src.id];
  const bugLine = codeBug
    ? code.split("\n").findIndex((l) => l.includes("skills[1:]"))
    : -1;
  const lines = useMemo(
    () => highlightLines(code, src.language),
    [code, src.language],
  );

  return (
    <Window
      {...win}
      label={t("desktop.apps.code")}
      title={`resume — src/${src.file}`}
      rect={{ w: 900, h: 600 }}
      className="border border-[#2a2f3b] bg-ink-800 text-ink-text"
      barClassName="h-9 border-b border-ink-500 bg-ink-850"
    >
      <div className="flex min-h-0 flex-1">
        <nav
          aria-label={t("desktop.code.files")}
          className="hidden w-[200px] flex-none flex-col gap-0.5 border-r border-ink-500 bg-ink-850 px-2.5 py-3 text-[13px] sm:flex"
        >
          {FOLDERS.map((f) => (
            <div key={f.name} role="group" aria-label={f.name}>
              <button
                type="button"
                aria-expanded={!!openDirs[f.name]}
                onClick={() =>
                  setOpenDirs((d) => ({ ...d, [f.name]: !d[f.name] }))
                }
                className="flex w-full items-center gap-1.5 rounded-md px-1.5 py-1 text-left text-ink-soft hover:bg-ink-700"
              >
                <i
                  className={`material-symbols-outlined text-lg transition-transform duration-150 ${openDirs[f.name] ? "rotate-90" : ""}`}
                  aria-hidden="true"
                >
                  chevron_right
                </i>
                {f.name}
              </button>
              {openDirs[f.name] &&
                (f.name === "src"
                  ? SOURCES.map((s) => (
                      <button
                        key={s.id}
                        type="button"
                        onClick={() => onTab(s.id)}
                        className={`flex min-h-[30px] w-full items-center gap-2 rounded-md py-1.5 pl-[30px] pr-1.5 text-left ${s.id === src.id ? "bg-ink-600 text-white" : "text-ink-soft hover:bg-ink-700"}`}
                      >
                        <i
                          className="material-symbols-outlined text-[17px]"
                          style={{ color: s.color }}
                          aria-hidden="true"
                        >
                          {s.icon}
                        </i>
                        {s.file}
                      </button>
                    ))
                  : // ponytail: files outside src/ are listed for realism but don't open
                    f.files.map((name) => (
                      <div
                        key={name}
                        className="flex min-h-[30px] items-center gap-2 py-1.5 pl-[30px] pr-1.5 text-ink-muted"
                      >
                        <i
                          className="material-symbols-outlined text-[17px]"
                          aria-hidden="true"
                        >
                          description
                        </i>
                        {name}
                      </div>
                    )))}
            </div>
          ))}
        </nav>
        <div className="flex min-w-0 flex-1 flex-col">
          <div
            role="tablist"
            className="flex h-[34px] flex-none overflow-x-auto border-b border-ink-500 bg-ink-900"
          >
            {SOURCES.map((s) => (
              <button
                key={s.id}
                type="button"
                role="tab"
                aria-selected={s.id === src.id}
                onClick={() => onTab(s.id)}
                className={`flex items-center whitespace-nowrap border-r border-ink-500 px-3.5 text-xs ${s.id === src.id ? "bg-ink-800 text-white shadow-[inset_0_2px_0_#b98ab9]" : "text-ink-soft hover:bg-ink-800"}`}
              >
                {s.file}
              </button>
            ))}
          </div>
          <pre className="m-0 min-h-0 flex-1 overflow-auto bg-ink-900 py-3.5 font-mono text-[13px] leading-[1.8]">
            <code>
              {lines.concat(note(src).length ? [""] : []).map((html, i) => (
                <div key={i} className="flex gap-[18px] px-4">
                  <span className="w-[22px] flex-none select-none text-right text-[#4f5664]">
                    {i + 1}
                  </span>
                  {i === bugLine ? (
                    // a lint squiggle, like an editor's warning
                    <button
                      type="button"
                      title="Possible off-by-one: the loop skips the first skill"
                      onClick={() => squash("code")}
                      className="cursor-text whitespace-pre text-left underline decoration-[#e06c75] decoration-wavy underline-offset-4"
                      dangerouslySetInnerHTML={{ __html: html }}
                    />
                  ) : (
                    <span
                      className="whitespace-pre"
                      dangerouslySetInnerHTML={{ __html: html || " " }}
                    />
                  )}
                </div>
              ))}
              {note(src).length > 0 &&
                (unfolded ? (
                  note(src).map((l, i) => (
                    <div
                      key={`n${i}`}
                      className="flex animate-[app-open_0.3s_ease-out] gap-[18px] bg-lilac/10 px-4"
                    >
                      <span className="w-[22px] flex-none select-none text-right text-[#4f5664]">
                        {lines.length + 2 + i}
                      </span>
                      <span className="whitespace-pre italic text-[#7f848e]">
                        {l}
                      </span>
                    </div>
                  ))
                ) : (
                  <div className="flex gap-[18px] px-4">
                    <span className="w-[22px] flex-none select-none text-right text-[#4f5664]">
                      {lines.length + 2}
                    </span>
                    <button
                      type="button"
                      onClick={(e) => {
                        const pre = e.currentTarget.closest("pre");
                        setUnfolded(true);
                        requestAnimationFrame(() =>
                          pre.scrollTo({
                            top: pre.scrollHeight,
                            behavior: "smooth",
                          }),
                        );
                      }}
                      className="rounded bg-ink-600 px-2 text-[12px] text-ink-soft hover:bg-ink-500 hover:text-white"
                    >
                      ⋯ {t("desktop.code.folded", { n: note(src).length })}
                    </button>
                  </div>
                ))}
            </code>
          </pre>
          <div className="flex h-6 flex-none items-center justify-between border-t border-ink-500 bg-ink-950 px-3 font-mono text-[11px] text-ink-muted">
            <span>⑂ main ⊗ 0 ⚠ 0</span>
            <span>Ln 1/{lines.length} · Spaces: 2 · UTF-8</span>
          </div>
        </div>
      </div>
    </Window>
  );
};

export default Code;
