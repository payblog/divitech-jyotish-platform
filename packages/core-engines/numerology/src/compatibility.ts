import { DEFAULT_RULE_PACK } from "./defaults.ts";
import { calculateIndianNumerology } from "./indian.ts";
import type {
  CalculationTraceStep,
  CompatibilityMatrix,
  CompatibilityResult,
  NumerologyRulePack,
  SingleDigit,
} from "./types.ts";

const DIGITS: readonly SingleDigit[] = [1, 2, 3, 4, 5, 6, 7, 8, 9];

/**
 * Validates and normalizes a 9×9 compatibility matrix (keys "1".."9", scores 0–100).
 */
export function loadCompatibilityMatrix(raw: unknown): CompatibilityMatrix {
  if (typeof raw !== "object" || raw === null) {
    throw new Error("Compatibility matrix must be an object keyed 1–9.");
  }

  const source = raw as Record<string, unknown>;
  const matrix: CompatibilityMatrix = {};

  for (const rowDigit of DIGITS) {
    const rKey = String(rowDigit);
    const rowRaw = source[rKey];
    if (typeof rowRaw !== "object" || rowRaw === null) {
      throw new Error(`Compatibility matrix is missing row "${rKey}".`);
    }
    const rowObj = rowRaw as Record<string, unknown>;
    matrix[rKey] = {};

    for (const colDigit of DIGITS) {
      const cKey = String(colDigit);
      const val = rowObj[cKey];
      if (typeof val !== "number" || !Number.isFinite(val) || val < 0 || val > 100) {
        throw new Error(
          `Invalid compatibility score at [${rKey}][${cKey}]: expected number 0–100.`
        );
      }
      matrix[rKey]![cKey] = Math.round(val);
    }
  }

  return matrix;
}

/**
 * Looks up a pair score from a validated 9×9 compatibility matrix.
 */
export function lookupPairScore(
  a: SingleDigit,
  b: SingleDigit,
  matrix: CompatibilityMatrix = DEFAULT_RULE_PACK.compatibilityMatrix
): number {
  const row = matrix[String(a)];
  const score = row?.[String(b)];
  if (typeof score !== "number") {
    throw new Error(`Missing compatibility entry for pair (${a}, ${b}).`);
  }
  return score;
}

/**
 * Computes a deterministic 0–100 Vedic numerology compatibility score between two DOBs.
 * Weights: 40% Mulank-Mulank, 30% Bhagyank-Bhagyank, 30% cross-harmony (A.Mulank↔B.Bhagyank & A.Bhagyank↔B.Mulank).
 */
export function scoreCompatibility(
  dobA: string,
  dobB: string,
  rulePack: NumerologyRulePack = DEFAULT_RULE_PACK
): CompatibilityResult {
  const matrix = loadCompatibilityMatrix(rulePack.compatibilityMatrix);
  const a = calculateIndianNumerology(dobA, undefined, rulePack);
  const b = calculateIndianNumerology(dobB, undefined, rulePack);

  const mulankScore = lookupPairScore(a.mulank.root, b.mulank.root, matrix);
  const bhagyankScore = lookupPairScore(a.bhagyank.root, b.bhagyank.root, matrix);
  const crossABScore = lookupPairScore(a.mulank.root, b.bhagyank.root, matrix);
  const crossBAScore = lookupPairScore(a.bhagyank.root, b.mulank.root, matrix);

  const crossAverage = (crossABScore + crossBAScore) / 2;
  const rawOverall = mulankScore * 0.4 + bhagyankScore * 0.3 + crossAverage * 0.3;
  const overallScore = Math.max(0, Math.min(100, Math.round(rawOverall)));

  const band: CompatibilityResult["band"] =
    overallScore >= 78
      ? "Harmonious"
      : overallScore >= 58
        ? "Balanced"
        : "Growth-Oriented";

  const trace: CalculationTraceStep[] = [
    {
      step: 1,
      label: "Profile A core digits",
      expression: dobA,
      result: `Mulank ${a.mulank.formatted}, Bhagyank ${a.bhagyank.formatted}`,
    },
    {
      step: 2,
      label: "Profile B core digits",
      expression: dobB,
      result: `Mulank ${b.mulank.formatted}, Bhagyank ${b.bhagyank.formatted}`,
    },
    {
      step: 3,
      label: "Matrix lookup (Mulank & Bhagyank)",
      expression: `M(${a.mulank.root},${b.mulank.root})=${mulankScore}, B(${a.bhagyank.root},${b.bhagyank.root})=${bhagyankScore}`,
      result: `Cross A↔B=${crossABScore}, B↔A=${crossBAScore}`,
    },
    {
      step: 4,
      label: "Weighted score (40/30/30)",
      expression: `0.4×${mulankScore} + 0.3×${bhagyankScore} + 0.3×${crossAverage.toFixed(1)}`,
      result: `${overallScore}/100 (${band})`,
    },
  ];

  return {
    personA: {
      dob: a.dob.iso,
      mulank: a.mulank.root,
      bhagyank: a.bhagyank.root,
    },
    personB: {
      dob: b.dob.iso,
      mulank: b.mulank.root,
      bhagyank: b.bhagyank.root,
    },
    matrixVersion: rulePack.version,
    mulankScore,
    bhagyankScore,
    crossABScore,
    crossBAScore,
    overallScore,
    band,
    trace,
  };
}
