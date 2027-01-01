import { DEFAULT_RULE_PACK } from "./defaults.ts";
import { normalizeLatinName, reduceNumber } from "./reduction.ts";
import type {
  CalculationTraceStep,
  ChaldeanResult,
  LetterBreakdownItem,
  NumerologyRulePack,
  SingleDigit,
} from "./types.ts";

/**
 * Validates that a Chaldean letter map strictly assigns digits 1–8 only
 * and leaves 9 unassigned to any letter.
 */
export function assertValidChaldeanMap(map: Readonly<Record<string, number>>): void {
  for (const [letter, value] of Object.entries(map)) {
    if (value === 9) {
      throw new Error(
        `Invalid Chaldean rule pack: digit 9 must not be assigned to any letter (found "${letter}" -> 9).`
      );
    }
    if (!Number.isInteger(value) || value < 1 || value > 8) {
      throw new Error(
        `Invalid Chaldean value for letter "${letter}": expected integer 1–8, got ${value}.`
      );
    }
  }
}

/**
 * Calculates Chaldean name numerology (classical system where 9 is unassigned to letters).
 */
export function calculateChaldean(
  name: string,
  rulePack: NumerologyRulePack = DEFAULT_RULE_PACK
): ChaldeanResult {
  assertValidChaldeanMap(rulePack.chaldean);

  const normalizedName = normalizeLatinName(name);
  const vowelSet = new Set(rulePack.vowels);
  const letterBreakdown: LetterBreakdownItem[] = [];
  const trace: CalculationTraceStep[] = [];

  if (!normalizedName) {
    throw new Error("Please provide a name containing at least one Latin letter (A–Z).");
  }

  let compound = 0;
  for (const letter of normalizedName) {
    const val = rulePack.chaldean[letter];
    if (val === undefined) {
      throw new Error(`Letter "${letter}" missing from Chaldean rule map.`);
    }
    compound += val;
    letterBreakdown.push({
      letter,
      value: val,
      isVowel: vowelSet.has(letter),
    });
  }

  trace.push({
    step: 1,
    label: "Chaldean letter mapping (9 unassigned)",
    expression: letterBreakdown.map((item) => `${item.letter}(${item.value})`).join(" + "),
    result: `${compound}`,
  });

  const reduced = reduceNumber(compound, {
    preserveMaster: false,
    label: "Chaldean root reduction",
    startStep: 2,
  });

  trace.push(...reduced.trace);

  return {
    inputName: name,
    normalizedName,
    letterBreakdown,
    compound,
    value: reduced.root as SingleDigit,
    formatted: reduced.formatted,
    unassignedDigit: 9,
    trace,
  };
}
