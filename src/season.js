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
