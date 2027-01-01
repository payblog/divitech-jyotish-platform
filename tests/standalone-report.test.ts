import test from "node:test";
import assert from "node:assert/strict";
import { generateStandaloneReport } from "../packages/core-engines/numerology/src/standalone-report.ts";

test("generateStandaloneReport calculates Indian & Chaldean profile accurately", () => {
  const result = generateStandaloneReport({
    fullName: "Aryan Sharma",
    dob: "1994-08-29",
    referenceYear: 2027,
  });

  // Mulank (day 29 -> 2/29)
  assert.equal(result.hero.mulank.root, 2);
  assert.equal(result.hero.mulank.compound, 29);
  assert.equal(result.hero.mulank.formatted, "2/29");
  assert.equal(result.hero.mulank.planet.english, "Moon");

  // Bhagyank (1+9+9+4+0+8+2+9 = 42 -> 6/42)
  assert.equal(result.hero.bhagyank.root, 6);
  assert.equal(result.hero.bhagyank.compound, 42);
  assert.equal(result.hero.bhagyank.formatted, "6/42");
  assert.equal(result.hero.bhagyank.planet.english, "Venus");

  // Chaldean Name Analysis
  assert.ok(result.hero.chaldeanName.fullName.compound > 0);
  assert.ok(result.hero.chaldeanName.fullName.root >= 1 && result.hero.chaldeanName.fullName.root <= 9);
  assert.ok(result.hero.chaldeanName.firstName);
  assert.ok(result.hero.chaldeanName.surname);

  // Lo Shu Grid (3x3)
  assert.equal(result.loShu.grid.length, 3);
  assert.equal(result.loShu.grid[0].length, 3);
  // Row 1 is 4, 9, 2
  assert.equal(result.loShu.grid[0][0].number, 4);
  assert.equal(result.loShu.grid[0][1].number, 9);
  assert.equal(result.loShu.grid[0][2].number, 2);
  // Row 2 is 3, 5, 7
  assert.equal(result.loShu.grid[1][0].number, 3);
  assert.equal(result.loShu.grid[1][1].number, 5);
  assert.equal(result.loShu.grid[1][2].number, 7);
  // Row 3 is 8, 1, 6
  assert.equal(result.loShu.grid[2][0].number, 8);
  assert.equal(result.loShu.grid[2][1].number, 1);
  assert.equal(result.loShu.grid[2][2].number, 6);

  // Digits from 1994-08-29 + Bhagyank 6:
  // 1: count 1
  // 9: count 2
  // 4: count 1
  // 8: count 1
  // 2: count 1
  // 9: count +1 -> 3
  // Bhagyank 6: count 1
  assert.equal(result.loShu.flatGrid[9].count, 3);
  assert.equal(result.loShu.flatGrid[9].status, "repeated");
  assert.equal(result.loShu.flatGrid[6].count, 1);
  assert.equal(result.loShu.flatGrid[6].sources.bhagyank, 1);

  // 5-Year Forecast 2027 to 2031
  assert.equal(result.fiveYearForecast.length, 5);
  assert.equal(result.fiveYearForecast[0].year, 2027);
  assert.equal(result.fiveYearForecast[4].year, 2031);
  assert.ok(["Excellent", "Very Good", "Supportive", "Completion", "Careful"].includes(result.fiveYearForecast[0].outlookBadge));

  // Life Pillars
  assert.ok(result.lifePillars.career.strengths.length > 0);
  assert.ok(result.lifePillars.money.strengths.length > 0);
  assert.ok(result.lifePillars.health.vulnerabilities.length > 0);
  assert.ok(result.lifePillars.love.strengths.length > 0);

  // Action plan
  assert.ok(result.actionPlan.favorableFactors.favorableDates.length > 0);
  assert.ok(result.actionPlan.coreLifePrinciple.length > 20);
});
