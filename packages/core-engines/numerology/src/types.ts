export type SingleDigit = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9;
export type MasterNumber = 11 | 22 | 33;
export type NumerologyValue = SingleDigit | MasterNumber;

export type CompatibilityMatrix = Record<string, Record<string, number>>;

export interface PlanetAssociation {
  sanskrit: string;
  english: string;
  motif: string;
}

export interface PersonalYearTheme {
  title: string;
  focus: string;
}

export interface NumerologyRulePack {
  version: string;
  schemaVersion: number;
  id: string;
  masterNumbers: readonly number[];
  vowels: readonly string[];
  chaldeanUnassigned: readonly number[];
  chaldean: Readonly<Record<string, number>>;
  pythagorean: Readonly<Record<string, number>>;
  planets: Readonly<Record<string, PlanetAssociation>>;
  compatibilityMatrix: CompatibilityMatrix;
  personalYearThemes: Readonly<Record<string, PersonalYearTheme>>;
  numberThemes: Readonly<Record<string, string>>;
}

export interface ParsedDob {
  iso: string;
  year: number;
  month: number;
  day: number;
}

export interface CalculationTraceStep {
  step: number;
  label: string;
  expression: string;
  result: string;
}

export interface LetterBreakdownItem {
  letter: string;
  value: number;
  isVowel: boolean;
}

export interface ReducedNumber {
  /** Final reduced value (1–9, or 11/22/33 when master preservation is enabled and matched). */
  value: NumerologyValue;
  /** Initial unreduced compound sum before iterative digit reduction (or original day for Mulank). */
  compound: number;
  /** Single-digit root (always 1–9), even when value is a Master number. */
  root: SingleDigit;
  /** True when the final value was preserved as a Master number (11, 22, or 33). */
  isMaster: boolean;
  /** Display notation such as "2/29" or "6/42". */
  formatted: string;
  /** Deterministic step-by-step calculation trace. */
  trace: CalculationTraceStep[];
}

export interface IndianNumerologyResult {
  dob: ParsedDob;
  mulank: ReducedNumber;
  bhagyank: ReducedNumber;
  namank: ReducedNumber | null;
  mulankPlanet: PlanetAssociation;
  bhagyankPlanet: PlanetAssociation;
  theme: string;
  trace: CalculationTraceStep[];
}

export interface ChaldeanResult {
  inputName: string;
  normalizedName: string;
  letterBreakdown: LetterBreakdownItem[];
  compound: number;
  value: SingleDigit;
  formatted: string;
  unassignedDigit: 9;
  trace: CalculationTraceStep[];
}

export interface PythagoreanOptions {
  preserveMaster?: boolean;
}

export interface PythagoreanResult {
  dob: ParsedDob;
  inputName: string;
  normalizedName: string;
  preserveMaster: boolean;
  lifePath: ReducedNumber;
  expression: ReducedNumber | null;
  soulUrge: ReducedNumber | null;
  personality: ReducedNumber | null;
  letterBreakdown: LetterBreakdownItem[];
  trace: CalculationTraceStep[];
}

export interface PersonalYearEntry {
  year: number;
  value: SingleDigit;
  compound: number;
  theme: PersonalYearTheme;
  trace: CalculationTraceStep[];
}

export interface CompatibilityResult {
  personA: {
    dob: string;
    mulank: SingleDigit;
    bhagyank: SingleDigit;
  };
  personB: {
    dob: string;
    mulank: SingleDigit;
    bhagyank: SingleDigit;
  };
  matrixVersion: string;
  mulankScore: number;
  bhagyankScore: number;
  crossABScore: number;
  crossBAScore: number;
  overallScore: number;
  band: "Harmonious" | "Balanced" | "Growth-Oriented";
  trace: CalculationTraceStep[];
}
