import { tones, W, H } from "./pattern";

test("a project always gets the same picture, and another project a different one", () => {
  const builder = tones("builder");
  expect(builder).toEqual(tones("builder"));
  expect(builder).not.toEqual(tones("sprint"));
  expect(builder).toHaveLength(W * H);
});

test("the picture is mostly ground, with some accent and a little highlight", () => {
  const count = [0, 0, 0];
  tones("hub").forEach((t) => count[t]++);
  expect(count[0]).toBeGreaterThan(count[1]);
  expect(count[1]).toBeGreaterThan(0);
  expect(count[2]).toBeGreaterThan(0);
});
