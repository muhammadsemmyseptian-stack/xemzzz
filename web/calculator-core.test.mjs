import test from "node:test";
import assert from "node:assert/strict";
import { calculatePosition } from "./calculator-core.mjs";

test("rounds lot down so estimated loss stays within risk budget", () => {
  const result = calculatePosition(10000, 60, 1, 3);
  assert.equal(result.riskBudgetUsc, 100);
  assert.equal(result.lot, 0.16);
  assert.equal(result.potentialLossUsc, 96);
  assert.equal(result.takeProfitUnits, 180);
  assert.equal(result.potentialProfitUsc, 288);
  assert.equal(result.belowMinimum, false);
});

test("supports an editable 10 percent risk and reward multiplier", () => {
  const result = calculatePosition(10000, 60, 10, 2);
  assert.equal(result.lot, 1.66);
  assert.equal(result.potentialLossUsc, 996);
  assert.equal(result.takeProfitUnits, 120);
  assert.equal(result.potentialProfitUsc, 1992);
});

test("returns no trade size below the 0.01 cent-lot minimum", () => {
  const result = calculatePosition(50, 60, 1, 3);
  assert.equal(result.lot, 0);
  assert.equal(result.belowMinimum, true);
  assert.equal(result.potentialLossUsc, 0);
});

test("rejects invalid inputs", () => {
  assert.throws(() => calculatePosition(0, 60, 1, 3), RangeError);
  assert.throws(() => calculatePosition(1000, 0, 1, 3), RangeError);
  assert.throws(() => calculatePosition(1000, 60, 101, 3), RangeError);
});
