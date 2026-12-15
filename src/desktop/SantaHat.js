import React from "react";

// sits on the about-me emoji's head over Christmas
const SantaHat = ({ className = "" }) => (
  <svg
    viewBox="0 0 32 26"
    aria-hidden="true"
    className={`pointer-events-none absolute ${className}`}
  >
    <path
      d="M3 20 C3 11 9 4 17 4 C23 4 27 7 29 12 C30 15 30 18 29 20 Z"
      fill="#d42a2a"
    />
    <path d="M17 5 C22 5 26 8 28 11 L26 12 C25 9 22 7 18 7 Z" fill="#b51f1f" />
    <rect x="3" y="18" width="26" height="5" rx="2.5" fill="#f4f4f4" />
    <circle cx="28.5" cy="13.5" r="3" fill="#f4f4f4" />
  </svg>
);

export default SantaHat;
