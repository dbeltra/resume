import { allRounds, makeRounds } from "./PixelPerfect";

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
