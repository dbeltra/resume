// David's listening history from ListenBrainz: public API, no key, CORS open.
// (Last.fm put its read API behind Pro on 2026-12-01; it still feeds
// ListenBrainz through the linked-account import.)
const API = "https://api.listenbrainz.org/1";
export const USER = "dbeltra";

const get = async (path) => {
  const res = await fetch(`${API}${path}`);
  if (!res.ok) throw new Error(`listenbrainz ${res.status}`);
  return res.status === 204 ? null : res.json(); // 204: stats not computed yet
};

export const cover = (mbid) =>
  mbid ? `https://coverartarchive.org/release/${mbid}/front-250` : null;

export const toSong = (l) => {
  const m = l.track_metadata;
  return {
    name: m.track_name,
    artist: m.artist_name,
    art: cover(m.mbid_mapping?.caa_release_mbid),
    track: m.additional_info?.origin_url?.startsWith(
      "https://open.spotify.com/",
    )
      ? m.additional_info.origin_url
      : null,
    live: !!l.playing_now,
    at: l.listened_at ? l.listened_at * 1000 : null,
  };
};

export const topList = (json) =>
  (json?.payload?.recordings || []).map((r) => ({
    name: r.track_name,
    artist: r.artist_name,
    plays: r.listen_count,
    art: cover(r.caa_release_mbid),
  }));

// one iTunes lookup per song gives both the 30 s preview and, for songs
// MusicBrainz couldn't match (e.g. the playing-now one), a cover
const itunes = new Map();
const lookup = (song) => {
  const k = `${song.artist} ${song.name}`;
  if (!itunes.has(k))
    itunes.set(
      k,
      fetch(
        `https://itunes.apple.com/search?entity=song&limit=1&term=${encodeURIComponent(k)}`,
      )
        .then((r) => r.json())
        .then((d) => d.results?.[0] || null)
        .catch(() => null),
    );
  return itunes.get(k);
};
export const findPreview = (song) =>
  lookup(song).then((r) => r?.previewUrl || null);
// Spotify listens carry the track URL, and Spotify's oEmbed (keyless, CORS
// open) answers with its album cover
const oembed = (url) =>
  fetch(`https://open.spotify.com/oembed?url=${encodeURIComponent(url)}`)
    .then((r) => r.json())
    .then((d) => d.thumbnail_url || null)
    .catch(() => null);
const fillArt = async (song) => {
  if (!song || song.art) return;
  song.art =
    (song.track && (await oembed(song.track))) ||
    (await lookup(song))?.artworkUrl100?.replace("100x100bb", "600x600bb") ||
    null;
};

// playing-now first, then the latest listens, without back-to-back repeats
async function recent(limit) {
  const [now, past] = await Promise.all([
    get(`/user/${USER}/playing-now`),
    get(`/user/${USER}/listens?count=${limit}`),
  ]);
  const songs = [
    ...(now?.payload?.listens || []),
    ...(past?.payload?.listens || []),
  ].map(toSong);
  return songs.filter(
    (x, i) =>
      i === 0 ||
      x.name !== songs[i - 1].name ||
      x.artist !== songs[i - 1].artist,
  );
}

export async function getRecentSongs(limit = 6) {
  const songs = (await recent(limit)).slice(0, limit);
  await Promise.all(songs.map(fillArt));
  return songs;
}

export async function getLibrary() {
  const [songs, stats] = await Promise.all([
    recent(6),
    get(`/stats/user/${USER}/recordings?range=week&count=5`),
  ]);
  const top = topList(stats);
  const hero =
    songs.find((x) => x.live) || (top[0] && { ...top[0], live: false }) || null;
  const list = songs.filter((x) => !x.live).slice(0, 5);
  await Promise.all([hero, ...list].map(fillArt));
  return { hero, recent: list, top };
}

export const spotify = (m) =>
  m.track ||
  `https://open.spotify.com/search/${encodeURIComponent(`${m.artist} ${m.name}`)}`;
