import { phase } from "./phase";

test("the text and the plates move through the stack together", () => {
  expect(phase(0, 6)).toMatchObject({ explode: 0, focus: -1, step: 0 });
  // each layer gets its own slice of the tour, in order
  const steps = [0.21, 0.33, 0.43, 0.54, 0.64, 0.75].map((p) => phase(p, 6));
  expect(steps.map((s) => s.focus)).toEqual([0, 1, 2, 3, 4, 5]);
  expect(steps.map((s) => s.step)).toEqual([1, 2, 3, 4, 5, 6]);
  expect(phase(0.82, 6).focus).toBe(5); // the last layer holds to the end of the tour
  expect(phase(1, 6)).toMatchObject({
    explode: 1,
    flat: 1,
    focus: -1,
    step: 7,
  });
});
