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

// About me's face: 👨🏻‍💻, or a seasonal costume that keeps the laptop. The
// laptop is 👨🏻‍💻's own, cropped, so it matches on every system.
export const AboutFace = () => {
  const costume = isChristmas() ? "🎅🏻" : isSpooky() ? "🧛🏻‍♂️" : null;
  if (!costume) return "👨🏻‍💻";
  return (
    <span className="relative inline-flex items-center justify-center">
      {costume}
      <span className="absolute inset-0 flex items-center justify-center [clip-path:inset(52%_17%_0_17%)]">
        👨🏻‍💻
      </span>
    </span>
  );
};
