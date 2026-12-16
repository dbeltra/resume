import { allRounds, makeRounds, NEW_FROM } from "./PixelPerfect";

// at the target, the middle card has the same gap on both sides
test("spacing target leaves equal gaps", () => {
  for (let n = 1; n < 200; n++) {
    const { left, right, target } = allRounds(n).find(
      (r) => r.kind === "spacing",
    );
    const w = 70;
    expect(target - w / 2 - (left + w)).toBeCloseTo(right - (target + w / 2));
  }
});

test("four different rounds a day, not always the same four", () => {
  const days = new Set();
  for (let n = 1; n < 30; n++) {
    const kinds = makeRounds(n).map((r) => r.kind);
    expect(new Set(kinds).size).toBe(4);
    days.add(kinds.join());
  }
  expect(days.size).toBeGreaterThan(20);
});

test("day 1, already played, keeps exactly its rounds", () => {
  expect(makeRounds(1)).toEqual([
    { kind: "level", target: 0, start: -8 },
    {
      kind: "center",
      frame: { x: 69, y: 55, width: 350, height: 217 },
      s: 43,
      target: [222.5, 142],
      start: [75, 61],
    },
    { kind: "baseline", target: 153, start: 102 },
    { kind: "align", target: 134, start: 192 },
  ]);
});

test("the four new rounds turn up from day 2", () => {
  const seen = new Set();
  for (let n = NEW_FROM; n < 60; n++)
    makeRounds(n).forEach((r) => seen.add(r.kind));
  ["arrows", "crowd", "tall", "hub"].forEach((k) => expect(seen).toContain(k));
});

test("from day 2 the centre round's frame sits in the middle", () => {
  for (let n = NEW_FROM; n < 60; n++) {
    const { frame } = allRounds(n).find((r) => r.kind === "center");
    expect(Math.abs(frame.x * 2 + frame.width - 520)).toBeLessThanOrEqual(1);
    expect(Math.abs(frame.y * 2 + frame.height - 300)).toBeLessThanOrEqual(1);
  }
});

test("from day 2 the midpoint line is centred and stays on the canvas", () => {
  for (let n = NEW_FROM; n < 200; n++) {
    const { a, b, target } = allRounds(n).find((r) => r.kind === "midpoint");
    expect(target).toEqual([260, 150]);
    [a, b].forEach(([x, y]) => {
      expect(x).toBeGreaterThanOrEqual(10);
      expect(x).toBeLessThanOrEqual(510);
      expect(y).toBeGreaterThanOrEqual(10);
      expect(y).toBeLessThanOrEqual(290);
    });
  }
});
