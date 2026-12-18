import React from "react";

// ?date=2026-12-25 previews a season (search part, before the #route)
export const today = () => {
  const d = new URLSearchParams(window.location.search).get("date");
  return d ? new Date(`${d}T12:00`) : new Date();
};

// Christmas in Catalonia runs to Reis
export const isChristmas = (d = today()) =>
  d.getMonth() === 11 || (d.getMonth() === 0 && d.getDate() <= 6);

// Halloween through Castanyada and Tots Sants (Nov 1)
export const isSpooky = (d = today()) =>
  (d.getMonth() === 9 && d.getDate() >= 24) ||
  (d.getMonth() === 10 && d.getDate() === 1);

// About me's face: 👨🏻‍💻, or a seasonal costume behind a drawn laptop.
// ponytail: the laptop is drawn, not cropped from 👨🏻‍💻, because each
// platform (Apple, Samsung, Google) lays its emoji out differently.
export const AboutFace = () => {
  const costume = isChristmas() ? "🎅🏻" : isSpooky() ? "🧛🏻‍♂️" : null;
  if (!costume) return "👨🏻‍💻";
  return (
    <span className="relative inline-flex">
      {/* clipped at the laptop's base: some platforms draw the body lower,
          and it showed under the laptop */}
      <span className="[clip-path:inset(-50%_-50%_4%_-50%)]">{costume}</span>
      <svg
        viewBox="0 0 100 50"
        aria-hidden="true"
        className="absolute inset-x-[16%] bottom-0 w-[68%]"
      >
        <rect x="4" width="92" height="44" rx="4" fill="#bcc0c6" />
        <rect y="42" width="100" height="8" rx="3" fill="#7d828b" />
        <circle cx="50" cy="21" r="5" fill="#fff" opacity=".7" />
      </svg>
    </span>
  );
};
