import { toSong, topList, getRecentSongs, getLibrary } from "./listenbrainz";

const listen = (name, extra = {}) => ({
  listened_at: 1794308261,
  track_metadata: {
    track_name: name,
    artist_name: "Lori Meyers",
    mbid_mapping: { caa_release_mbid: "rel-1" },
  },
  ...extra,
});

test("a listen maps to a song with a Cover Art Archive cover", () => {
  expect(toSong(listen("DESTINO"))).toEqual({
    name: "DESTINO",
    artist: "Lori Meyers",
    art: "https://coverartarchive.org/release/rel-1/front-250",
    track: null,
    live: false,
    at: 1794308261000,
  });
});

test("week stats not computed yet (204) means no top list", () => {
  expect(topList(null)).toEqual([]);
});

// fake ListenBrainz + iTunes, answering by URL
const serve = (routes) => {
  globalThis.fetch = jest.fn(async (url) => {
    const hit = Object.keys(routes).find((k) => url.includes(k));
    const body = routes[hit];
    return {
      ok: true,
      status: body === null ? 204 : 200,
      json: async () => body,
    };
  });
};

test("playing-now goes first, takes an iTunes cover, repeats collapse", async () => {
  serve({
    "playing-now": {
      payload: {
        listens: [
          {
            playing_now: true,
            track_metadata: { track_name: "Live", artist_name: "Band" },
          },
        ],
      },
    },
    "/listens": {
      payload: { listens: [listen("A"), listen("A"), listen("B")] },
    },
    "itunes.apple.com": {
      results: [{ artworkUrl100: "https://x/100x100bb.jpg", previewUrl: "p" }],
    },
  });
  const songs = await getRecentSongs();
  expect(songs.map((s) => s.name)).toEqual(["Live", "A", "B"]);
  expect(songs[0]).toMatchObject({
    live: true,
    art: "https://x/600x600bb.jpg",
  });
});

test("a Spotify listen takes its cover from Spotify's oEmbed", async () => {
  serve({
    "playing-now": {
      payload: {
        listens: [
          {
            playing_now: true,
            track_metadata: {
              track_name: "En Valmy",
              artist_name: "Alcalá Norte",
              additional_info: {
                origin_url: "https://open.spotify.com/track/4Ry",
              },
            },
          },
        ],
      },
    },
    "/listens": { payload: { listens: [] } },
    "open.spotify.com/oembed": { thumbnail_url: "https://cdn/cover.jpg" },
  });
  const [song] = await getRecentSongs();
  expect(song.art).toBe("https://cdn/cover.jpg");
  expect(song.track).toBe("https://open.spotify.com/track/4Ry");
});

test("library hero is the week's top track when nothing is playing", async () => {
  serve({
    "playing-now": { payload: { listens: [] } },
    "/listens": { payload: { listens: [listen("A")] } },
    "/stats/": {
      payload: {
        recordings: [
          {
            track_name: "En Valmy",
            artist_name: "Alcalá Norte",
            listen_count: 3,
            caa_release_mbid: "rel-2",
          },
        ],
      },
    },
  });
  const lib = await getLibrary();
  expect(lib.hero).toMatchObject({ name: "En Valmy", plays: 3, live: false });
  expect(lib.recent.map((s) => s.name)).toEqual(["A"]);
});
