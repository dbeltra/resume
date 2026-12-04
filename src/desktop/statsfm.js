// David's Spotify streams from stats.fm: public profile, no key, CORS open.
// stats.fm polls Spotify itself, so nothing scrobbles. (Last.fm's read API
// went Pro on 2026-12-01 and ListenBrainz's Spotify/Last.fm imports kept
// stalling.)
const API = "https://api.stats.fm/api/v1";
export const USER = "dbeltra";

const get = async (path) => {
  const res = await fetch(`${API}${path}`);
  if (!res.ok) throw new Error(`stats.fm ${res.status}`);
  return res.json();
};

export const toSong = (track, extra = {}) => ({
  name: track.name,
  artist: track.artists?.[0]?.name,
  art: track.albums?.[0]?.image || null,
  track: track.externalIds?.spotify?.[0]
    ? `https://open.spotify.com/track/${track.externalIds.spotify[0]}`
    : null,
  preview: track.appleMusicPreview || track.spotifyPreview || null,
  live: false,
  at: null,
  ...extra,
});

// free accounts get no stream counts: plays stays null and isn't shown
export const topList = (json) =>
  (json?.items || []).map((x) => toSong(x.track, { plays: x.streams }));

// stats.fm usually ships a preview; iTunes search covers the rest
export const findPreview = async (song) =>
  song.preview ||
  fetch(
    `https://itunes.apple.com/search?entity=song&limit=1&term=${encodeURIComponent(`${song.artist} ${song.name}`)}`,
  )
    .then((r) => r.json())
    .then((d) => d.results?.[0]?.previewUrl || null)
    .catch(() => null);

// playing-now first, then the latest streams, without back-to-back repeats
async function recent(limit) {
  const [now, past] = await Promise.all([
    get(`/users/${USER}/streams/current`).catch(() => null),
    get(`/users/${USER}/streams/recent?limit=${limit}`),
  ]);
  const songs = [
    ...(now?.item?.isPlaying && now.item.track
      ? [toSong(now.item.track, { live: true })]
      : []),
    ...(past?.items || [])
      .slice(0, limit) // ponytail: the API ignores limit and sends ~50
      .map((s) => toSong(s.track, { at: Date.parse(s.endTime) })),
  ];
  return songs.filter(
    (x, i) =>
      i === 0 ||
      x.name !== songs[i - 1].name ||
      x.artist !== songs[i - 1].artist,
  );
}

export const getRecentSongs = async (limit = 6) =>
  (await recent(limit)).slice(0, limit);

export async function getLibrary() {
  const [songs, stats] = await Promise.all([
    recent(6),
    get(`/users/${USER}/top/tracks?range=weeks&limit=5`),
  ]);
  const top = topList(stats).slice(0, 5);
  const hero = songs.find((x) => x.live) || top[0] || null;
  const list = songs.filter((x) => !x.live).slice(0, 5);
  return { hero, recent: list, top };
}

export const spotify = (m) =>
  m.track ||
  `https://open.spotify.com/search/${encodeURIComponent(`${m.artist} ${m.name}`)}`;
