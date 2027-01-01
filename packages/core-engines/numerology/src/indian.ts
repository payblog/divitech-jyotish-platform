import { calculateChaldean } from "./chaldean.ts";
import { DEFAULT_RULE_PACK } from "./defaults.ts";
import { parseDob, reduceNumber, toDigits } from "./reduction.ts";
import type {
  CalculationTraceStep,
  IndianNumerologyResult,
  NumerologyRulePack,
  ReducedNumber,
} from "./types.ts";

/**
 * Indian (Vedic) Numerology:
 * - Mulank (Driver / Psychic): day of birth reduced to 1–9, compound kept (e.g., 29 -> 2/29).
 * - Bhagyank (Conductor / Destiny): sum of all digits in YYYY-MM-DD reduced to 1–9, compound kept (e.g., 1994-08-29 -> 42 -> 6/42).
 * - Namank (optional): classical Chaldean name sum reduced to 1–9.
 */
export function calculateIndianNumerology(
  dob: string,
  name?: string,
  rulePack: NumerologyRulePack = DEFAULT_RULE_PACK
): IndianNumerologyResult {
  const parsed = parseDob(dob);
  const trace: CalculationTraceStep[] = [];

  // Mulank from birth day
  const mulankReduced = reduceNumber(parsed.day, {
    preserveMaster: false,
    label: "Mulank reduction (birth day)",
    startStep: 1,
  });
  const mulank: ReducedNumber = {
    ...mulankReduced,
    compound: parsed.day,
    formatted: parsed.day > 9 ? `${mulankReduced.root}/${parsed.day}` : `${mulankReduced.root}`,
  };
  trace.push(...mulank.trace);

  // Bhagyank from all digits of YYYY-MM-DD
  const dobDigits = toDigits(parsed.iso);
  const bhagyankCompound = dobDigits.reduce((acc, d) => acc + d, 0);
  const bhagyankStart = trace.length + 1;

  const bhagyankStep: CalculationTraceStep = {
    step: bhagyankStart,
    label: "Bhagyank digit sum (full DOB)",
    expression: dobDigits.join(" + "),
    result: `${bhagyankCompound}`,
  };

  const bhagyankReduced = reduceNumber(bhagyankCompound, {
    preserveMaster: false,
    label: "Bhagyank reduction",
    startStep: bhagyankStart + 1,
  });

  const bhagyankTrace = [bhagyankStep, ...bhagyankReduced.trace];
  const bhagyank: ReducedNumber = {
    ...bhagyankReduced,
    compound: bhagyankCompound,
    formatted:
      bhagyankCompound > 9
        ? `${bhagyankReduced.root}/${bhagyankCompound}`
        : `${bhagyankReduced.root}`,
    trace: bhagyankTrace,
  };
  trace.push(...bhagyankTrace);

  // Optional Namank using Chaldean letter mapping
  let namank: ReducedNumber | null = null;
  if (name && name.trim().replace(/[^A-Za-z]/g, "").length > 0) {
    const chaldean = calculateChaldean(name, rulePack);
    const offset = trace.length;
    const shiftedTrace = chaldean.trace.map((item, idx) => ({
      ...item,
      step: offset + idx + 1,
      label: `Namank — ${item.label}`,
    }));
    namank = {
      value: chaldean.value,
      compound: chaldean.compound,
      root: chaldean.value,
      isMaster: false,
      formatted: chaldean.formatted,
      trace: shiftedTrace,
    };
    trace.push(...shiftedTrace);
  }

  const mulankPlanet = rulePack.planets[String(mulank.root)] ?? {
    sanskrit: "Surya",
    english: "Sun",
    motif: "Initiative & clarity",
  };
  const bhagyankPlanet = rulePack.planets[String(bhagyank.root)] ?? {
    sanskrit: "Surya",
    english: "Sun",
    motif: "Initiative & clarity",
  };

  const theme = rulePack.numberThemes[String(mulank.root)] ?? "";

  return {
    dob: parsed,
    mulank,
    bhagyank,
    namank,
    mulankPlanet,
    bhagyankPlanet,
    theme,
    trace,
  };
}
