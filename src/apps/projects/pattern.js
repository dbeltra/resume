// a project's cover art, drawn from its id rather than a photo: a soft cloud
// of its colours, dithered to three flat tones on a 4×4 Bayer matrix like an
// old screen, and kept dark so a mock on top stays readable. The same id
// always draws the same picture

// mulberry32, seeded with an FNV-1a hash of the id
const random = (id) => {
  let a = 2166136261;
  for (const ch of id) a = Math.imul(a ^ ch.charCodeAt(0), 16777619);
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
};

// smooth value noise in about 0..1, with two finer octaves on top
const noise = (r) => {
  const g = Array.from({ length: 256 }, r);
  const at = (x, y) => g[((x * 73856093) ^ (y * 19349663)) & 255];
  const ease = (t) => t * t * (3 - 2 * t);
  const one = (x, y) => {
    const xi = Math.floor(x);
    const yi = Math.floor(y);
    const u = ease(x - xi);
    const v = ease(y - yi);
    const a = at(xi, yi);
    const b = at(xi + 1, yi);
    const c = at(xi, yi + 1);
    const d = at(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  };
  return (x, y) =>
    one(x, y) * 0.6 + one(x * 2.1, y * 2.1) * 0.3 + one(x * 4.3, y * 4.3) * 0.1;
};

const BAYER = [
  [0, 8, 2, 10],
  [12, 4, 14, 6],
  [3, 11, 1, 9],
  [15, 7, 13, 5],
];

export const W = 160;
export const H = 100;

// each pixel's tone: 0 the ground, 1 the accent, 2 the highlight. Pure, so
// it's testable without a canvas
export const tones = (id) => {
  const r = random(id);
  const n = noise(r);
  // the cloud's brightest spot, and where in the noise this picture sits
  const cx = r();
  const cy = r();
  const ox = r() * 9;
  const oy = r() * 9;
  const out = new Uint8Array(W * H);
  for (let j = 0; j < H; j++)
    for (let i = 0; i < W; i++) {
      const u = i / W;
      const v = j / H;
      // ponytail: the 0.3 keeps most of it ground; lower it for brighter art
      const t =
        n(u * 3 + ox, v * 2 + oy) * 0.8 +
        (1 - Math.hypot(u - cx, v - cy)) * 0.45 -
        0.3;
      const th = (BAYER[j % 4][i % 4] + 0.5) / 16;
      out[j * W + i] = t > th + 0.35 ? 2 : t > th ? 1 : 0;
    }
  return out;
};

const rgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
const toward = (a, b, by) => a.map((x, i) => Math.round(x + (b[i] - x) * by));
const DARK = [13, 15, 19];

// as a CSS background image, drawn once per project. Empty where there's no
// canvas (tests), so the base colour shows
const drawn = {};
export const pattern = (id, [base, a, b]) => {
  if (id in drawn) return drawn[id];
  const canvas = document.createElement("canvas");
  const ctx = canvas.getContext?.("2d");
  if (!ctx) return (drawn[id] = "");
  canvas.width = W;
  canvas.height = H;
  const palette = [
    toward(rgb(base), DARK, 0.86),
    toward(rgb(a), DARK, 0.3),
    toward(rgb(b), DARK, 0.1),
  ];
  const img = ctx.createImageData(W, H);
  tones(id).forEach((tone, k) => img.data.set([...palette[tone], 255], k * 4));
  ctx.putImageData(img, 0, 0);
  return (drawn[id] = `url(${canvas.toDataURL()})`);
};
