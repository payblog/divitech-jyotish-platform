import { DEFAULT_RULE_PACK } from "./defaults.ts";
import { parseDob, reduceNumber, sumDigits } from "./reduction.ts";
import type {
  CalculationTraceStep,
  NumerologyRulePack,
  PersonalYearEntry,
  SingleDigit,
} from "./types.ts";

/**
 * Calculates the Personal Year for a single calendar year:
 * Personal Year = reduce(birthDay + birthMonth + sumDigits(targetYear)).
 */
export function calculatePersonalYear(
  dob: string,
  targetYear: number,
  rulePack: NumerologyRulePack = DEFAULT_RULE_PACK
): PersonalYearEntry {
  const parsed = parseDob(dob);
  if (!Number.isInteger(targetYear) || targetYear < 1900 || targetYear > 2200) {
    throw new Error(`Invalid target year ${targetYear}. Expected 1900–2200.`);
  }

  const dayRoot = reduceNumber(parsed.day, { preserveMaster: false }).root;
  const monthRoot = reduceNumber(parsed.month, { preserveMaster: false }).root;
  const yearDigitSum = sumDigits(targetYear);
  const yearRoot = reduceNumber(yearDigitSum, { preserveMaster: false }).root;

  const compound = dayRoot + monthRoot + yearRoot;
  const trace: CalculationTraceStep[] = [
    {
      step: 1,
      label: "Personal Year components",
      expression: `Day(${parsed.day}->${dayRoot}) + Month(${parsed.month}->${monthRoot}) + Year(${targetYear}->${yearDigitSum}->${yearRoot})`,
      result: `${compound}`,
    },
  ];

  const reduced = reduceNumber(compound, {
    preserveMaster: false,
    label: "Personal Year reduction",
    startStep: 2,
  });
  trace.push(...reduced.trace);

  const value = reduced.root as SingleDigit;
  const theme = rulePack.personalYearThemes[String(value)] ?? {
    title: `Year ${value}`,
    focus: "Reflective cycle.",
  };

  return {
    year: targetYear,
    value,
    compound,
    theme,
    trace,
  };
}

/**
 * Generates a consecutive 9-year Personal Year cycle starting from `startYear`.
 */
export function calculatePersonalYearCycle(
  dob: string,
  startYear: number,
  rulePack: NumerologyRulePack = DEFAULT_RULE_PACK
): PersonalYearEntry[] {
  const entries: PersonalYearEntry[] = [];
  for (let offset = 0; offset < 9; offset += 1) {
    entries.push(calculatePersonalYear(dob, startYear + offset, rulePack));
  }
  return entries;
}
