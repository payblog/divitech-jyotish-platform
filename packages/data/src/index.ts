import enMessages from "../v1/i18n/en.json";
import bnMessages from "../v1/i18n/bn.json";
import hiMessages from "../v1/i18n/hi.json";
import manifest from "../v1/manifest.json";
import numerologyRules from "../v1/numerology-rules.json";

export type SupportedLocale = "en" | "bn" | "hi";
export type Messages = typeof enMessages;
export type NumerologyRulePack = typeof numerologyRules;
export type DataManifest = typeof manifest;

export const BUNDLED_MANIFEST: DataManifest = manifest;
export const BUNDLED_NUMEROLOGY_RULES: NumerologyRulePack = numerologyRules;

export const BUNDLED_MESSAGES: Record<SupportedLocale, Messages> = {
  en: enMessages,
  bn: bnMessages,
  hi: hiMessages,
};

export function getJsDelivrUrl(baseUrl: string | undefined, relativePath: string): string | null {
  if (!baseUrl || !baseUrl.trim()) return null;
  const normalizedBase = baseUrl.trim().replace(/\/+$/, "");
  const normalizedPath = relativePath.replace(/^\/+/, "");
  return `${normalizedBase}/${normalizedPath}`;
}
