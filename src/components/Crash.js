import React from "react";
import { useTranslation } from "react-i18next";
import DIcon from "../assets/icons/icon-d.svg"; // the menu bar's D, crisp at boot size
import Forest from "../assets/wallpapers/forest.jpg"; // Dan Otis, Unsplash

// macOS's login screen: the date and time on top, the user at the bottom,
// over the forest wallpaper (dimmed, so the white reads on it)
const Boot = () => {
  const { i18n } = useTranslation();
  const lang = i18n.resolvedLanguage;
  const now = new Date();
  return (
    <div className="absolute inset-0 flex flex-col items-center justify-between py-[9vh] font-sans text-white">
      <img
        src={Forest}
        alt=""
        className="absolute inset-0 h-full w-full object-cover brightness-[0.55]"
      />
      <div className="relative text-center drop-shadow">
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
      <div className="relative flex flex-col items-center">
        <img src={DIcon} alt="" className="mb-3 h-16 w-16 drop-shadow" />
        <p className="mb-4 text-[15px] font-semibold drop-shadow">
          David Beltrà
        </p>
        <div className="h-1.5 w-40 overflow-hidden rounded-full bg-white/25">
          <div className="h-full animate-[loadbar_2.2s_ease-in-out_forwards] bg-white" />
        </div>
      </div>
    </div>
  );
};

// rm -rf / -> "panic" (kernel panic screen) -> "boot" (logo + progress bar).
// Shut Down -> "off" (click to wake) -> "boot".
// Desktop drives the phases and resets itself when the boot finishes.
const Crash = ({ phase, offText, onWake }) => (
  <div
    role="alert"
    className="fixed inset-0 z-[10000] flex flex-col items-center justify-center bg-black p-8 font-mono text-[13px] text-[#d7dae0]"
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
      <Boot />
    )}
  </div>
);

export default Crash;
