import React, { useEffect, useRef } from "react";
import { prefersReducedMotion } from "./genie";
import { useTranslation } from "react-i18next";
import DIcon from "../assets/icons/icon-d.svg"; // the menu bar's D, crisp at boot size
import Stars from "../assets/wallpapers/stars.jpg"; // the default wallpaper, Benjamin Voros / Unsplash
// "Notification 2" by ebcrosby, CC BY 3.0, credited on the boot screen
import LoginSound from "../assets/sounds/login.mp3";

// browsers block sound before the visitor's first click or key, so a fresh
// visit's intro often stays silent; Restart, chosen from a menu, plays it
export const playLogin = () => {
  const a = new Audio(LoginSound);
  a.volume = 0.6;
  a.play().catch(() => {});
};

// the login video (Kling, from the stars wallpaper): the shooting star glides
// into place over 3s and the last frame is the wallpaper itself. It plays
// once; login starts just before the end, so the slow-down below lands on
// that last frame. If the video fails, its first frame (the poster) stays.
const VIDEO = `${process.env.PUBLIC_URL}/boot/stars`;
const SLOW_MS = 1200; // the video eases down to a stop in this time
// 3042ms of video, less the ~390ms the slow-down still plays (1.2s easing
// from 1x to 0.1x): the boot screen's least time on screen
export const BOOT_MS = 2650;
export const LOGIN_MS = 1400; // how long "login" lasts before the desktop shows

// macOS's login screen: the date and time on top, the user at the bottom,
// over the stars, dimmed so the white reads on it. At login the video slows
// to a stop like macOS's dynamic wallpapers, brightens, and fades into the
// desktop's own wallpaper.
const Boot = ({ leaving }) => {
  const { t, i18n } = useTranslation();
  const lang = i18n.resolvedLanguage;
  const now = new Date();
  const video = useRef(null);
  useEffect(() => {
    const v = video.current;
    if (!leaving || !v) return;
    const start = performance.now();
    let raf;
    const step = (time) => {
      const k = Math.min(1, (time - start) / SLOW_MS);
      // ease-out from 1x to 0.1x: browsers refuse rates under 0.0625
      v.playbackRate = 1 - 0.9 * (1 - (1 - k) ** 3);
      if (k < 1) raf = requestAnimationFrame(step);
      else v.pause();
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [leaving]);
  const fade = `transition-opacity duration-500 ${leaving ? "opacity-0" : ""}`;
  const bg = `absolute inset-0 h-full w-full object-cover transition-[filter] duration-[1200ms] ${leaving ? "brightness-100" : "brightness-[0.55]"}`;
  return (
    <div
      className={`absolute inset-0 flex flex-col items-center justify-between py-[9vh] font-sans text-white transition-opacity delay-[900ms] duration-500 ${leaving ? "opacity-0" : ""}`}
    >
      {prefersReducedMotion() ? (
        <img src={Stars} alt="" className={bg} />
      ) : (
        <video
          ref={video}
          poster={`${VIDEO}-start.jpg`}
          className={bg}
          autoPlay
          muted
          playsInline
          aria-hidden="true"
        >
          <source src={`${VIDEO}.webm`} type="video/webm" />
          <source src={`${VIDEO}.mp4`} type="video/mp4" />
        </video>
      )}
      <div className={`relative text-center drop-shadow ${fade}`}>
        <p className="text-xl font-semibold first-letter:uppercase">
          {now.toLocaleDateString(lang, {
            weekday: "long",
            day: "numeric",
            month: "long",
          })}
        </p>
        <p className="text-[96px] font-semibold leading-none tracking-tight">
          {now.toLocaleTimeString(lang, {
            hour: "numeric",
            minute: "2-digit",
            hourCycle: "h23",
          })}
        </p>
      </div>
      <div className={`relative flex flex-col items-center ${fade}`}>
        <img src={DIcon} alt="" className="mb-3 h-16 w-16 drop-shadow" />
        <p className="mb-4 text-[15px] font-semibold drop-shadow">
          David Beltrà
        </p>
        <div className="h-1.5 w-40 overflow-hidden rounded-full bg-white/25">
          <div className="h-full animate-[loadbar_2.6s_ease-in-out_forwards] bg-white" />
        </div>
      </div>
      {/* the video's credit says it's AI-made: its watermarks are painted
          over with the wallpaper's own pixels (public/boot/) */}
      <p
        className={`absolute bottom-2 right-3 flex gap-3 ${fade} text-[11px] text-white/70 [text-shadow:0_1px_2px_rgba(0,0,0,0.6)]`}
      >
        <span>{t("desktop.videoBy")}</span>
        <a
          href="https://freesound.org/people/ebcrosby/sounds/332651/"
          target="_blank"
          rel="noopener noreferrer"
          className="hover:text-white"
        >
          {t("desktop.soundBy")}
        </a>
      </p>
    </div>
  );
};

// rm -rf / -> "panic" (kernel panic screen) -> "boot" (login screen) ->
// "login" (it slows, brightens and fades out). Shut Down -> "off" -> "boot".
// Desktop drives the phases and resets itself when the boot finishes.
const Crash = ({ phase, offText, onWake }) => (
  <div
    role="alert"
    className={`fixed inset-0 z-[10000] flex flex-col items-center justify-center ${phase === "login" ? "pointer-events-none" : "bg-black"} p-8 font-mono text-[13px] text-[#d7dae0]`}
  >
    {phase === "off" ? (
      <button
        type="button"
        // eslint-disable-next-line jsx-a11y/no-autofocus
        autoFocus
        onClick={onWake}
        className="absolute inset-0 cursor-default text-[#6b7080] outline-none"
      >
        <span className="animate-[caret_2s_steps(1)_infinite]">{offText}</span>
      </button>
    ) : phase === "panic" ? (
      <pre className="max-w-2xl whitespace-pre-wrap">
        {`panic(cpu 0 caller 0xffffff8012a4b2c1): "rm -rf /" issued by guest
Kernel version: DavidOS 12.0.0 (curiosity-powered)
Backtrace:
  0xffffff80 guest_curiosity + 0x2a
  0xffffff81 rm_rf_root + 0x1337
  0xffffff82 nothing_was_actually_deleted + 0x0

Don't worry, this is a resume. Rebooting…`}
      </pre>
    ) : (
      <Boot leaving={phase === "login"} />
    )}
  </div>
);

export default Crash;
