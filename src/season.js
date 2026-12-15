// ?date=2026-12-25 previews a season (search part, before the #route)
export const today = () => {
  const d = new URLSearchParams(window.location.search).get("date");
  return d ? new Date(`${d}T12:00`) : new Date();
};

// Christmas in Catalonia runs to Reis
export const isChristmas = (d = today()) =>
  d.getMonth() === 11 || (d.getMonth() === 0 && d.getDate() <= 6);
