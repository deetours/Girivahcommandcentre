import test from "node:test";
import assert from "node:assert/strict";

// Mirror of app/lib/command-centre/availability.ts half-open interval logic
function intervalsOverlap(startA, endA, startB, endB) {
  return startA < endB && endA > startB;
}

test("same-day checkout and check-in do NOT overlap [start, end)", () => {
  assert.equal(intervalsOverlap("2027-01-03", "2027-01-05", "2027-01-05", "2027-01-07"), false);
  assert.equal(intervalsOverlap("2027-01-05", "2027-01-07", "2027-01-03", "2027-01-05"), false);
});

test("overlapping date ranges ARE detected", () => {
  assert.equal(intervalsOverlap("2027-01-03", "2027-01-06", "2027-01-05", "2027-01-08"), true);
  assert.equal(intervalsOverlap("2027-01-03", "2027-01-10", "2027-01-05", "2027-01-07"), true);
  assert.equal(intervalsOverlap("2027-01-04", "2027-01-05", "2027-01-03", "2027-01-06"), true);
});
