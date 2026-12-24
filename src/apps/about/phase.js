// Where the About stack is, from how far through its stage you've scrolled.
// Shared by the 3D scene (scene.js) and the text beside it (Stack.js), so
// the words and the plates always agree. p goes 0 → 1 over the stage.
//   0.06 → 0.20  the stack comes apart
//   0.20 → 0.82  one layer at a time
//   0.86 → 0.98  the plates stand up into a grid of cards
export const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const smooth = (t) => t * t * (3 - 2 * t);

export const phase = (p, n) => {
  const explode = smooth(clamp((p - 0.06) / 0.14));
  const tour = clamp((p - 0.2) / 0.62);
  const flat = smooth(clamp((p - 0.86) / 0.12));
  const focus =
    p < 0.2 || p > 0.84 ? -1 : Math.min(n - 1, Math.floor(tour * n));
  // the text: 0 is the intro, 1..n the layers, n + 1 the closing line
  const step = p < 0.2 ? 0 : p > 0.84 ? n + 1 : focus + 1;
  return { explode, flat, focus, step };
};
