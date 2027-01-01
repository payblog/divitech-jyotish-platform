import { DEFAULT_RULE_PACK } from "./defaults.ts";
import { normalizeLatinName, parseDob, reduceNumber, toDigits } from "./reduction.ts";
import type {
  CalculationTraceStep,
  LetterBreakdownItem,
  NumerologyRulePack,
  PythagoreanOptions,
  PythagoreanResult,
  ReducedNumber,
} from "./types.ts";

function reduceNameSegment(
  items: LetterBreakdownItem[],
  label: string,
  preserveMaster: boolean,
  startStep: number
): ReducedNumber {
  const compound = items.reduce((acc, item) => acc + item.value, 0);
  if (items.length === 0) {
    return {
      value: 1,
      compound: 0,
      root: 1,
      isMaster: false,
      formatted: "0",
      trace: [
        {
          step: startStep,
          label,
          expression: "(none)",
          result: "0",
        },
      ],
    };
  }
  const sumStep: CalculationTraceStep = {
    step: startStep,
    label: `${label} letter sum`,
    expression: items.map((item) => `${item.letter}(${item.value})`).join(" + "),
    result: `${compound}`,
  };
  const reduced = reduceNumber(compound, {
    preserveMaster,
    label: `${label} reduction`,
    startStep: startStep + 1,
  });
  return {
    ...reduced,
    compound,
    trace: [sumStep, ...reduced.trace],
  };
}

/**
 * Calculates Pythagorean numerology (Life Path, Expression, Soul Urge, Personality)
 * with configurable Master Number (11/22/33) preservation toggle.
 */
export function calculatePythagorean(
  dob: string,
  name = "",
  options: PythagoreanOptions = {},
  rulePack: NumerologyRulePack = DEFAULT_RULE_PACK
): PythagoreanResult {
  const preserveMaster = Boolean(options.preserveMaster);
  const parsed = parseDob(dob);
  const trace: CalculationTraceStep[] = [];

  // Life Path reduces month, day, and year components separately first, then sums them.
  const monthReduced = reduceNumber(parsed.month, {
    preserveMaster,
    label: "Life Path — Month component",
    startStep: 1,
  });
  const dayReduced = reduceNumber(parsed.day, {
    preserveMaster,
    label: "Life Path — Day component",
    startStep: monthReduced.trace.length + 1,
  });
  const yearDigits = toDigits(parsed.year);
  const yearSum = yearDigits.reduce((acc, d) => acc + d, 0);
  const yearSumStep: CalculationTraceStep = {
    step: monthReduced.trace.length + dayReduced.trace.length + 1,
    label: "Life Path — Year digit sum",
    expression: yearDigits.join(" + "),
    result: `${yearSum}`,
  };
  const yearReduced = reduceNumber(yearSum, {
    preserveMaster,
    label: "Life Path — Year component",
    startStep: yearSumStep.step + 1,
  });

  const combinedSum = monthReduced.value + dayReduced.value + yearReduced.value;
  const combineStep: CalculationTraceStep = {
    step: yearReduced.trace[yearReduced.trace.length - 1]!.step + 1,
    label: "Life Path — Combine components",
    expression: `${monthReduced.value} + ${dayReduced.value} + ${yearReduced.value}`,
    result: `${combinedSum}`,
  };

  const finalLifePath = reduceNumber(combinedSum, {
    preserveMaster,
    label: "Life Path — Final reduction",
    startStep: combineStep.step + 1,
  });

  const lifePathTrace = [
    ...monthReduced.trace,
    ...dayReduced.trace,
    yearSumStep,
    ...yearReduced.trace,
    combineStep,
    ...finalLifePath.trace,
  ];
  const lifePath: ReducedNumber = {
    ...finalLifePath,
    compound: combinedSum,
    formatted:
      finalLifePath.value === combinedSum
        ? `${finalLifePath.value}`
        : `${finalLifePath.value}/${combinedSum}`,
    trace: lifePathTrace,
  };
  trace.push(...lifePathTrace);

  // Name numbers (optional)
  const normalizedName = normalizeLatinName(name);
  const vowelSet = new Set(rulePack.vowels);
  const letterBreakdown: LetterBreakdownItem[] = [];

  for (const letter of normalizedName) {
    const val = rulePack.pythagorean[letter];
    if (val === undefined) {
      throw new Error(`Letter "${letter}" missing from Pythagorean rule map.`);
    }
    letterBreakdown.push({
      letter,
      value: val,
      isVowel: vowelSet.has(letter),
    });
  }

  let expression: ReducedNumber | null = null;
  let soulUrge: ReducedNumber | null = null;
  let personality: ReducedNumber | null = null;

  if (letterBreakdown.length > 0) {
    expression = reduceNameSegment(
      letterBreakdown,
      "Expression",
      preserveMaster,
      trace.length + 1
    );
    trace.push(...expression.trace);

    const vowelsOnly = letterBreakdown.filter((i) => i.isVowel);
    soulUrge = reduceNameSegment(vowelsOnly, "Soul Urge", preserveMaster, trace.length + 1);
    trace.push(...soulUrge.trace);

    const consonantsOnly = letterBreakdown.filter((i) => !i.isVowel);
    personality = reduceNameSegment(
      consonantsOnly,
      "Personality",
      preserveMaster,
      trace.length + 1
    );
    trace.push(...personality.trace);
  }

  return {
    dob: parsed,
    inputName: name,
    normalizedName,
    preserveMaster,
    lifePath,
    expression,
    soulUrge,
    personality,
    letterBreakdown,
    trace,
  };
}
