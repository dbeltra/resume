import React, { useEffect, useState } from "react";

// darker over the wallpaper while it's night in Barcelona. ?sky=day|night previews.
const API =
  "https://api.open-meteo.com/v1/forecast?latitude=41.39&longitude=2.17&daily=sunrise,sunset&timeformat=unixtime&forecast_days=1";

const phase = (now, rise, set) => (now > rise && now < set ? "day" : "night");

const TINT = { day: "", night: "bg-[#060a1c]/50" };

const Sky = () => {
  const preview = new URLSearchParams(window.location.search).get("sky");
  const [sky, setSky] = useState(null);
  const [now, setNow] = useState(() => Date.now() / 1000);

  useEffect(() => {
    if (preview) return;
    fetch(API)
      .then((r) => r.json())
      .then((d) =>
        setSky({
          rise: d.daily.sunrise[0],
          set: d.daily.sunset[0],
        }),
      )
      .catch(() => {}); // offline or blocked: plain wallpaper
    const id = setInterval(() => setNow(Date.now() / 1000), 5 * 60 * 1000);
    return () => clearInterval(id);
  }, [preview]);

  const p = preview || (sky && phase(now, sky.rise, sky.set));
  if (!p) return null;

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 transition-colors duration-[3s] ${TINT[p] || ""}`}
    />
  );
};

export default Sky;
