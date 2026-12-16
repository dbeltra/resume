// Pixel Perfect's daily stats: how many played, the average, where you stand.
// Totals are kept as counts per 0.5px band, so reading a day costs one row per
// band (at most ~200) however many people play.
const EPOCH = Date.UTC(2026, 11, 16); // puzzle #1, as in src/apps/daily/daily.js
const BAND = 0.5;
const TOP = 200; // the last band holds 100px and over
const ORIGINS = [
  "https://davidbeltra.com",
  "http://localhost:3000",
  "http://localhost:3100",
];

const today = () => Math.floor((Date.now() - EPOCH) / 864e5) + 1;

export default {
  async fetch(req, env) {
    const origin = req.headers.get("Origin");
    const headers = {
      "Access-Control-Allow-Origin": ORIGINS.includes(origin)
        ? origin
        : ORIGINS[0],
      "Access-Control-Allow-Methods": "GET, POST",
      "Access-Control-Allow-Headers": "Content-Type",
      Vary: "Origin",
    };
    const json = (body, status = 200) =>
      Response.json(body, { status, headers });
    if (req.method === "OPTIONS") return new Response(null, { headers });
    const url = new URL(req.url);
    if (url.pathname !== "/pixel") return json({ error: "not found" }, 404);

    // POST {day, total} records a finished game; GET ?day=&total= only reads
    const post = req.method === "POST";
    const { day, total } = post
      ? await req.json().catch(() => ({}))
      : {
          day: Number(url.searchParams.get("day")),
          total: Number(url.searchParams.get("total")),
        };
    // a player's local day can be one either side of UTC's
    if (
      !Number.isInteger(day) ||
      Math.abs(day - today()) > 1 ||
      typeof total !== "number" ||
      !(total >= 0 && total < 5000)
    )
      return json({ error: "bad request" }, 400);
    const band = Math.min(TOP, Math.floor(total / BAND));

    // ponytail: anyone can POST, one score per browser is only the client's
    // word; add a rate limit binding if the numbers ever get gamed
    if (post)
      await env.DB.batch([
        env.DB.prepare(
          "INSERT INTO bands (day, band, n) VALUES (?1, ?2, 1) ON CONFLICT (day, band) DO UPDATE SET n = n + 1",
        ).bind(day, band),
        env.DB.prepare(
          "INSERT INTO days (day, players, sum) VALUES (?1, 1, ?2) ON CONFLICT (day) DO UPDATE SET players = players + 1, sum = sum + ?2",
        ).bind(day, total),
      ]);
    const [b, d] = await env.DB.batch([
      env.DB.prepare("SELECT band, n FROM bands WHERE day = ?1").bind(day),
      env.DB.prepare("SELECT players, sum FROM days WHERE day = ?1").bind(day),
    ]);
    const { players = 0, sum = 0 } = d.results[0] || {};
    const worse = b.results
      .filter((r) => r.band > band)
      .reduce((a, r) => a + r.n, 0);
    return json({
      players,
      avg: players ? Math.round((sum / players) * 10) / 10 : null,
      // the share of everyone else you did better than; null if you're alone
      beat: players > 1 ? Math.round((100 * worse) / (players - 1)) : null,
      bands: b.results.map((r) => [r.band, r.n]),
      band,
    });
  },
};
