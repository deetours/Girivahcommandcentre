import test from "node:test";
import assert from "node:assert/strict";

// Mirror of app/lib/command-centre/availability.ts half-open interval logic
function intervalsOverlap(startA, endA, startB, endB) {
  return startA < endB && endA > startB;
}

function diffNights(checkIn, checkOut) {
  const start = new Date(`${checkIn}T00:00:00`).getTime();
  const end = new Date(`${checkOut}T00:00:00`).getTime();
  if (Number.isNaN(start) || Number.isNaN(end)) return 0;
  return Math.max(0, Math.round((end - start) / 86400000));
}

test("same-day checkout and check-in do NOT overlap [start, end)", () => {
  assert.equal(intervalsOverlap("2027-01-03", "2027-01-05", "2027-01-05", "2027-01-07"), false);
  assert.equal(intervalsOverlap("2027-01-05", "2027-01-07", "2027-01-03", "2027-01-05"), false);
});

test("overlapping date ranges ARE detected", () => {
  assert.equal(intervalsOverlap("2027-01-03", "2027-01-06", "2027-01-05", "2027-01-08"), true);
  assert.equal(intervalsOverlap("2027-01-03", "2027-01-10", "2027-01-05", "2027-01-07"), true);
  assert.equal(intervalsOverlap("2027-01-04", "2027-01-05", "2027-01-03", "2027-01-06"), true);
  assert.equal(intervalsOverlap("2027-01-03", "2027-01-05", "2027-01-03", "2027-01-05"), true);
});

test("diffNights computes exact night count and guards invalid ranges", () => {
  assert.equal(diffNights("2027-01-03", "2027-01-05"), 2);
  assert.equal(diffNights("2027-01-05", "2027-01-03"), 0);
  assert.equal(diffNights("invalid", "2027-01-05"), 0);
});
