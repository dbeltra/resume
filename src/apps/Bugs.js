import React from "react";
import { useTranslation } from "react-i18next";
import Window from "../components/Window";
import { BUGS, useBugs } from "../bugs";
import typo from "../assets/icons/bugs/typo.png";
import clock from "../assets/icons/bugs/clock.png";
import crawler from "../assets/icons/bugs/crawler.png";
import terminal from "../assets/icons/bugs/terminal.png";
import offbyone from "../assets/icons/bugs/offbyone.png";
import code from "../assets/icons/bugs/code.png";
import CheckIcon from "../assets/icons/bug-check.png";

// one specimen per bug (Flaticon); the worm is the crawler
const SPECIMEN = { typo, clock, crawler, terminal, offbyone, code };

// a push pin seen from above, lit from the top left: a domed head with a
// highlight and a dark rim, the needle's tip angling into the paper, and a
// soft shadow cast down and to the right
const Pin = () => (
  <svg
    aria-hidden="true"
    viewBox="0 0 20 20"
    className="absolute left-1/2 top-[3px] size-[18px] -translate-x-1/2"
  >
    <defs>
      <radialGradient id="pin-head" cx="0.35" cy="0.3" r="0.75">
        <stop offset="0" stopColor="#ff9b8f" />
        <stop offset="0.45" stopColor="#e0443a" />
        <stop offset="1" stopColor="#8f1c16" />
      </radialGradient>
      <radialGradient id="pin-shadow">
        <stop offset="0" stopColor="#3c2814" stopOpacity="0.45" />
        <stop offset="1" stopColor="#3c2814" stopOpacity="0" />
      </radialGradient>
    </defs>
    <ellipse cx="12.5" cy="13" rx="6.5" ry="4.5" fill="url(#pin-shadow)" />
    <path
      d="M10.6 11.5 L13.2 15.2"
      stroke="#8d8f94"
      strokeWidth="1.1"
      strokeLinecap="round"
    />
    <circle cx="9" cy="8.5" r="5.2" fill="url(#pin-head)" />
    <circle
      cx="9"
      cy="8.5"
      r="5.2"
      fill="none"
      stroke="#6e130f"
      strokeOpacity="0.5"
      strokeWidth="0.6"
    />
    <ellipse
      cx="7.3"
      cy="6.6"
      rx="1.8"
      ry="1.2"
      fill="#fff"
      fillOpacity="0.75"
      transform="rotate(-30 7.3 6.6)"
    />
  </svg>
);

// the Hall of Fame: names added by hand after they email in
const HALL = [];

// Not a system window: an entomologist's specimen case. Cream paper, serif
// labels, one pinned card per bug; unfound ones are a faded silhouette.
const serif = { fontFamily: 'Georgia, "Times New Roman", serif' };

// a found bug is a paper card pinned slightly askew: lit from above, a soft
// curl shadow at the bottom. On hover it swings straight around its pin and
// only the bottom lifts off the board (the shadow deepens below, not above)
const TILT = ["-1.6deg", "1.2deg", "-0.8deg", "1.8deg", "-1.3deg", "0.9deg"];
const PAPER =
  "border-[#d9cbad] bg-[linear-gradient(170deg,#fffdf7,#f6efdf_70%,#efe5cf)] " +
  "origin-[50%_12px] rotate-[var(--tilt)] shadow-[0_1px_1px_rgba(60,40,20,0.12),0_10px_12px_-10px_rgba(60,40,20,0.55),inset_0_-10px_14px_-12px_rgba(120,90,50,0.35)] " +
  "transition-[transform,box-shadow] duration-500 ease-[cubic-bezier(0.34,1.8,0.5,1)] " +
  "hover:rotate-0 hover:shadow-[0_1px_1px_rgba(60,40,20,0.12),0_20px_18px_-12px_rgba(60,40,20,0.55),inset_0_-10px_14px_-12px_rgba(120,90,50,0.3)] motion-reduce:transition-none";

const Bugs = ({ win }) => {
  const { t } = useTranslation();
  const { found } = useBugs();
  return (
    <Window
      {...win}
      label={t("desktop.apps.bugs")}
      rect={{ w: 580, h: 630 }}
      className="border border-[#5c4630] bg-[#f3ecdd] text-[#3b2f22]"
      barClassName="h-11 border-b border-[#d8ccb4] bg-[#e9dfca]"
      toolbar={
        <span
          style={serif}
          className="flex-1 pl-2 text-[14px] italic text-[#5c4630]"
        >
          {t("desktop.apps.bugs")} · {found.length}/{BUGS.length}
        </span>
      }
    >
      <div style={serif} className="flex-1 overflow-auto px-6 py-5">
        <h1 className="text-[26px] font-bold leading-tight text-[#3b2f22]">
          {t("desktop.apps.bugs")}
        </h1>
        <p className="mt-2 text-[13.5px] italic leading-relaxed text-[#6b5a45]">
          {t("desktop.bugs.intro")}
        </p>
        <ul className="mt-5 grid grid-cols-3 gap-3">
          {BUGS.map((id, i) => {
            const got = found.includes(id);
            return (
              <li
                key={id}
                style={got ? { "--tilt": TILT[i % TILT.length] } : undefined}
                className={`relative flex flex-col items-center rounded-sm border px-2 pb-3 pt-5 text-center ${got ? PAPER : "border-dashed border-[#cdbd9c] bg-transparent"}`}
              >
                {/* the pin */}
                {got && <Pin />}
                <img
                  src={SPECIMEN[id]}
                  alt=""
                  className={`size-11 ${got ? "" : "opacity-25 brightness-0"}`}
                />
                <span className="mt-2 text-[10px] uppercase tracking-[0.18em] text-[#9a8668]">
                  No. {i + 1}
                </span>
                <span className="mt-0.5 flex items-center gap-1 text-[13px] font-semibold">
                  {got ? t(`desktop.bugs.list.${id}.name`) : "???"}
                  {got && <img src={CheckIcon} alt="" className="size-3.5" />}
                </span>
                {!got && (
                  <span className="mt-1 text-[11.5px] italic leading-snug text-[#8a7759]">
                    {t(`desktop.bugs.list.${id}.hint`)}
                  </span>
                )}
              </li>
            );
          })}
        </ul>
        {/* the Hall of Fame, as a brass plaque */}
        <div className="mx-auto mt-6 max-w-[360px] rounded-md border border-[#8a6a2a] bg-[linear-gradient(180deg,#e8c879,#c79a3e_60%,#a87c2c)] p-[3px] shadow-[0_6px_16px_-8px_rgba(60,40,20,0.6)]">
          <div className="rounded-[4px] border border-[#f3dc9c]/60 px-4 py-3 text-center text-[#3d2a08]">
            <h2 className="text-[13px] font-bold uppercase tracking-[0.2em]">
              {t("desktop.bugs.hall")}
            </h2>
            <p className="mt-1 text-[13px] italic">
              {HALL.length ? HALL.join(" · ") : t("desktop.bugs.hallEmpty")}
            </p>
          </div>
        </div>
      </div>
    </Window>
  );
};

export default Bugs;
