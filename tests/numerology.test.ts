import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

import {
  DEFAULT_RULE_PACK,
  assertValidChaldeanMap,
  calculateChaldean,
  calculateIndianNumerology,
  calculatePersonalYear,
  calculatePersonalYearCycle,
  calculatePythagorean,
  loadCompatibilityMatrix,
  parseDob,
  scoreCompatibility,
} from "../packages/core-engines/numerology/src/index.ts";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const dataRulesPath = path.resolve(
  __dirname,
  "../packages/data/v1/numerology-rules.json"
);

test("Indian numerology: 1994-08-29 yields Mulank 2/29 and Bhagyank 6/42", () => {
  const result = calculateIndianNumerology("1994-08-29");

  assert.equal(result.mulank.root, 2);
  assert.equal(result.mulank.compound, 29);
  assert.equal(result.mulank.formatted, "2/29");

  assert.equal(result.bhagyank.root, 6);
  assert.equal(result.bhagyank.compound, 42);
  assert.equal(result.bhagyank.formatted, "6/42");

  assert.equal(result.mulankPlanet.sanskrit, "Chandra");
  assert.equal(result.bhagyankPlanet.sanskrit, "Shukra");
  assert.ok(result.trace.length >= 4, "Expected step-by-step calculation trace");
});

test("Indian numerology: single-digit day stays uncompounded and includes trace", () => {
  const result = calculateIndianNumerology("2000-01-05", "Divitech");
  assert.equal(result.mulank.root, 5);
  assert.equal(result.mulank.compound, 5);
  assert.equal(result.mulank.formatted, "5");
  assert.ok(result.namank !== null);
  assert.ok(result.namank.value >= 1 && result.namank.value <= 9);
});

test("Chaldean system strictly keeps digit 9 unassigned to any letter", () => {
  assert.doesNotThrow(() => assertValidChaldeanMap(DEFAULT_RULE_PACK.chaldean));
  const assignedValues = Object.values(DEFAULT_RULE_PACK.chaldean);
  assert.equal(assignedValues.includes(9), false);

  // Verify JSON rule pack on disk also keeps 9 unassigned and matches built-in defaults
  const jsonPack = JSON.parse(fs.readFileSync(dataRulesPath, "utf-8"));
  assert.equal(Object.values(jsonPack.chaldean).includes(9), false);
  assert.deepEqual(jsonPack.chaldean, DEFAULT_RULE_PACK.chaldean);
  assert.deepEqual(jsonPack.compatibilityMatrix, DEFAULT_RULE_PACK.compatibilityMatrix);

  // Verify tampered map assigning 9 throws
  assert.throws(
    () => assertValidChaldeanMap({ ...DEFAULT_RULE_PACK.chaldean, Z: 9 }),
    /9 must not be assigned/
  );
});

test("Chaldean name calculation produces exact compound sum, root, and trace", () => {
  // AARAV -> A(1)+A(1)+R(2)+A(1)+V(6) = 11 -> 2
  const result = calculateChaldean("Aarav");
  assert.equal(result.normalizedName, "AARAV");
  assert.equal(result.compound, 11);
  assert.equal(result.value, 2);
  assert.equal(result.formatted, "2/11");
  assert.equal(result.unassignedDigit, 9);
  assert.equal(result.letterBreakdown.length, 5);
  assert.ok(result.trace.length >= 2);
});

test("Pythagorean Master 11/22/33 preservation toggle works deterministically", () => {
  // 1990-02-08: Month(2) + Day(8) + Year(1+9+9+0=19->1) = 11
  const lp11On = calculatePythagorean("1990-02-08", "Divitech", { preserveMaster: true });
  const lp11Off = calculatePythagorean("1990-02-08", "Divitech", { preserveMaster: false });
  assert.equal(lp11On.lifePath.value, 11);
  assert.equal(lp11On.lifePath.isMaster, true);
  assert.equal(lp11On.lifePath.root, 2);
  assert.equal(lp11Off.lifePath.value, 2);
  assert.equal(lp11Off.lifePath.isMaster, false);

  // 2000-09-11: Month(9) + Day(11) + Year(2) = 22
  const lp22On = calculatePythagorean("2000-09-11", "", { preserveMaster: true });
  const lp22Off = calculatePythagorean("2000-09-11", "", { preserveMaster: false });
  assert.equal(lp22On.lifePath.value, 22);
  assert.equal(lp22On.lifePath.root, 4);
  assert.equal(lp22Off.lifePath.value, 4);

  // 2009-11-11: Month(11) + Day(11) + Year(11) = 33
  const lp33On = calculatePythagorean("2009-11-11", "", { preserveMaster: true });
  const lp33Off = calculatePythagorean("2009-11-11", "", { preserveMaster: false });
  assert.equal(lp33On.lifePath.value, 33);
  assert.equal(lp33On.lifePath.root, 6);
  assert.equal(lp33Off.lifePath.value, 6);
});

test("Personal Year and 9-year cycle advance sequentially across 1..9", () => {
  // 1994-08-29 in 2027: Day(29->2) + Month(8) + Year(2027->11->2) = 12 -> 3
  const py2027 = calculatePersonalYear("1994-08-29", 2027);
  assert.equal(py2027.year, 2027);
  assert.equal(py2027.compound, 12);
  assert.equal(py2027.value, 3);
  assert.ok(py2027.trace.length >= 2);

  const cycle = calculatePersonalYearCycle("1994-08-29", 2027);
  assert.equal(cycle.length, 9);
  const values = cycle.map((entry) => entry.value);
  // Every digit 1..9 appears exactly once in a 9-year consecutive cycle
  assert.deepEqual([...values].sort((a, b) => a - b), [1, 2, 3, 4, 5, 6, 7, 8, 9]);
  assert.equal(cycle[0]!.year, 2027);
  assert.equal(cycle[8]!.year, 2035);
});

test("9×9 compatibility matrix loader validates bounds and scorer is symmetric (0–100)", () => {
  const matrix = loadCompatibilityMatrix(DEFAULT_RULE_PACK.compatibilityMatrix);
  assert.equal(Object.keys(matrix).length, 9);

  // Check strict symmetry
  for (let i = 1; i <= 9; i += 1) {
    for (let j = 1; j <= 9; j += 1) {
      assert.equal(matrix[String(i)]![String(j)], matrix[String(j)]![String(i)]);
    }
  }

  const ab = scoreCompatibility("1994-08-29", "1992-05-14");
  const ba = scoreCompatibility("1992-05-14", "1994-08-29");
  assert.equal(ab.overallScore, ba.overallScore);
  assert.ok(ab.overallScore >= 0 && ab.overallScore <= 100);
  assert.ok(ab.trace.length >= 4);

  // Invalid matrix entry rejected
  const broken = structuredClone(DEFAULT_RULE_PACK.compatibilityMatrix);
  broken["1"]!["1"] = 105;
  assert.throws(() => loadCompatibilityMatrix(broken), /0–100/);
});

test("DOB parser rejects impossible calendar dates and accepts leap day 2000-02-29", () => {
  assert.equal(parseDob("2000-02-29").day, 29);
  assert.throws(() => parseDob("1999-02-29"), /Invalid calendar date/);
  assert.throws(() => parseDob("29-08-1994"), /Expected YYYY-MM-DD/);
});
