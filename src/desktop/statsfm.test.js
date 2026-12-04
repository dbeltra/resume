import { toSong, topList, getRecentSongs, getLibrary } from "./statsfm";

const track = (name) => ({
  name,
  artists: [{ name: "Lori Meyers" }],
  albums: [{ image: "https://cdn/cover.jpg" }],
  externalIds: { spotify: ["4Ry"] },
  appleMusicPreview: "https://p/a.m4a",
});
const stream = (name) => ({
  endTime: "2026-12-03T19:54:10.054Z",
  track: track(name),
});

test("a stats.fm track maps to a song with its cover, link and preview", () => {
  expect(toSong(track("DESTINO"))).toEqual({
    name: "DESTINO",
    artist: "Lori Meyers",
    art: "https://cdn/cover.jpg",
    track: "https://open.spotify.com/track/4Ry",
    preview: "https://p/a.m4a",
    live: false,
    at: null,
  });
});

test("free accounts have no stream counts", () => {
  expect(
    topList({ items: [{ streams: null, track: track("A") }] })[0].plays,
  ).toBeNull();
});

// fake stats.fm, answering by URL
const serve = (routes) => {
  globalThis.fetch = jest.fn(async (url) => {
    const hit = Object.keys(routes).find((k) => url.includes(k));
    return { ok: true, json: async () => routes[hit] };
  });
};

test("playing-now goes first, repeats collapse, limit holds", async () => {
  serve({
    "/streams/current": { item: { isPlaying: true, track: track("Live") } },
    "/streams/recent": {
      items: [stream("A"), stream("A"), stream("B"), stream("C")],
    },
  });
  const songs = await getRecentSongs(3);
  expect(songs.map((s) => s.name)).toEqual(["Live", "A", "B"]);
  expect(songs[0].live).toBe(true);
  expect(songs[1].at).toBe(Date.parse("2026-12-03T19:54:10.054Z"));
});

test("library hero is the week's top track when nothing is playing", async () => {
  serve({
    "/streams/current": { item: null },
    "/streams/recent": { items: [stream("A")] },
    "/top/tracks": { items: [{ streams: null, track: track("En Valmy") }] },
  });
  const lib = await getLibrary();
  expect(lib.hero).toMatchObject({ name: "En Valmy", live: false });
  expect(lib.recent.map((s) => s.name)).toEqual(["A"]);
});
