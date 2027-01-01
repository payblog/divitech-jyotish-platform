import type {
  CalculationTraceStep,
  MasterNumber,
  NumerologyValue,
  ParsedDob,
  ReducedNumber,
  SingleDigit,
} from "./types.ts";

const MASTER_SET = new Set<number>([11, 22, 33]);

/**
 * Strictly parses an ISO date string (YYYY-MM-DD) and validates calendar bounds (including leap years).
 */
export function parseDob(dob: string): ParsedDob {
  const trimmed = dob.trim();
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(trimmed);
  if (!match) {
    throw new Error(`Invalid date of birth "${dob}". Expected YYYY-MM-DD.`);
  }

  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);

  if (year < 1800 || year > 2200) {
    throw new Error(`Year ${year} is out of supported range (1800–2200).`);
  }
  if (month < 1 || month > 12) {
    throw new Error(`Invalid month ${month} in "${dob}".`);
  }

  const probe = new Date(Date.UTC(year, month - 1, day));
  if (
    probe.getUTCFullYear() !== year ||
    probe.getUTCMonth() !== month - 1 ||
    probe.getUTCDate() !== day
  ) {
    throw new Error(`Invalid calendar date "${dob}".`);
  }

  return { iso: trimmed, year, month, day };
}

/**
 * Extracts all numeric digits from a positive integer or digit string.
 */
export function toDigits(input: number | string): number[] {
  const str = String(input).replace(/\D/g, "");
  return str.split("").map((ch) => Number(ch));
}

export function sumDigits(input: number | string): number {
  return toDigits(input).reduce((acc, d) => acc + d, 0);
}

/**
 * Reduces a positive integer to a single digit (1–9), optionally preserving Master 11/22/33.
 * Produces an auditable step-by-step trace.
 */
export function reduceNumber(
  input: number,
  options: { preserveMaster?: boolean; label?: string; startStep?: number } = {}
): ReducedNumber {
  const { preserveMaster = false, label = "Reduction", startStep = 1 } = options;

  if (!Number.isInteger(input) || input < 0) {
    throw new Error(`Expected non-negative integer for reduction, received ${input}.`);
  }

  const compound = input;
  const trace: CalculationTraceStep[] = [];
  let current = input;
  let step = startStep;

  if (current === 0) {
    trace.push({
      step,
      label,
      expression: "0",
      result: "0",
    });
    return {
      value: 1,
      compound: 0,
      root: 1,
      isMaster: false,
      formatted: "0",
      trace,
    };
  }

  while (current > 9) {
    if (preserveMaster && MASTER_SET.has(current)) {
      trace.push({
        step,
        label: `${label} (Master preserved)`,
        expression: `${current}`,
        result: `${current} (Master Number)`,
      });
      const root = reduceToSingleDigit(current);
      return {
        value: current as MasterNumber,
        compound,
        root,
        isMaster: true,
        formatted: compound === current ? `${current}` : `${current}/${compound}`,
        trace,
      };
    }

    const digits = toDigits(current);
    const next = digits.reduce((acc, d) => acc + d, 0);
    trace.push({
      step,
      label,
      expression: digits.join(" + "),
      result: `${next}`,
    });
    current = next;
    step += 1;
  }

  const value = current as SingleDigit;
  if (trace.length === 0) {
    trace.push({
      step,
      label,
      expression: `${current}`,
      result: `${current}`,
    });
  }

  return {
    value: value as NumerologyValue,
    compound,
    root: value,
    isMaster: false,
    formatted: compound === value ? `${value}` : `${value}/${compound}`,
    trace,
  };
}

export function reduceToSingleDigit(input: number): SingleDigit {
  let n = Math.abs(Math.trunc(input));
  if (n === 0) return 9;
  while (n > 9) {
    n = sumDigits(n);
  }
  return n as SingleDigit;
}

/**
 * Normalizes a name to uppercase Latin letters A–Z for Chaldean/Pythagorean lookup.
 */
export function normalizeLatinName(name: string): string {
  return name.normalize("NFKD").replace(/[^A-Za-z]/g, "").toUpperCase();
}
