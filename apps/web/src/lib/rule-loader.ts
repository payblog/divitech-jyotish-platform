import {
  DEFAULT_RULE_PACK,
  loadCompatibilityMatrix,
  assertValidChaldeanMap,
  type NumerologyRulePack,
} from "@divitech/numerology";
import { BUNDLED_MESSAGES, getJsDelivrUrl, type Messages, type SupportedLocale } from "@divitech/data";

export interface LoadedRulePackResult {
  rulePack: NumerologyRulePack;
  source: "local" | "jsdelivr";
  url: string | null;
}

export function getJsDelivrBase(): string {
  return (process.env.NEXT_PUBLIC_JSDELIVR_BASE ?? "").trim();
}

/**
 * Loads versioned numerology rule packs from NEXT_PUBLIC_JSDELIVR_BASE when configured,
 * validating both Chaldean (9 unassigned) and the 9×9 compatibility matrix before use.
 * Always falls back cleanly to the bundled local rule pack.
 */
export async function loadNumerologyRulePack(): Promise<LoadedRulePackResult> {
  const cdnUrl = getJsDelivrUrl(getJsDelivrBase(), "v1/numerology-rules.json");
  if (!cdnUrl) {
    return { rulePack: DEFAULT_RULE_PACK, source: "local", url: null };
  }

  try {
    const response = await fetch(cdnUrl, { cache: "default" });
    if (!response.ok) {
      return { rulePack: DEFAULT_RULE_PACK, source: "local", url: cdnUrl };
    }
    const candidate = (await response.json()) as NumerologyRulePack;
    assertValidChaldeanMap(candidate.chaldean);
    loadCompatibilityMatrix(candidate.compatibilityMatrix);
    return { rulePack: candidate, source: "jsdelivr", url: cdnUrl };
  } catch {
    return { rulePack: DEFAULT_RULE_PACK, source: "local", url: cdnUrl };
  }
}

export async function loadLocaleMessages(locale: SupportedLocale): Promise<Messages> {
  const fallback = BUNDLED_MESSAGES[locale];
  const cdnUrl = getJsDelivrUrl(getJsDelivrBase(), `v1/i18n/${locale}.json`);
  if (!cdnUrl) return fallback;

  try {
    const response = await fetch(cdnUrl, { cache: "default" });
    if (!response.ok) return fallback;
    const remote = (await response.json()) as Partial<Messages>;
    return { ...fallback, ...remote };
  } catch {
    return fallback;
  }
}
