import type { StandaloneReportResult } from "@divitech/numerology";

export interface DeepGeminiDossier {
  executiveSummary: string;
  careerBlueprint: string[];
  karmicOpportunities: string[];
  remedialPractices: string[];
  generatedAt: string;
}

/**
 * Calls Gemini Proxy or uses local deterministic synthesis if proxy is not configured
 */
export async function requestDeepGeminiAnalysis(
  report: StandaloneReportResult,
  relationLabel: string = "Self"
): Promise<DeepGeminiDossier> {
  const proxyUrl = process.env.NEXT_PUBLIC_GEMINI_PROXY_URL;

  if (proxyUrl) {
    try {
      const prompt = `Generate an executive numerology dossier for ${report.input.fullName} (${relationLabel}), DOB ${report.input.dob}. Mulank ${report.hero.mulank.formatted} (${report.hero.mulank.planet.english}), Bhagyank ${report.hero.bhagyank.formatted} (${report.hero.bhagyank.planet.english}), Chaldean Name ${report.hero.chaldeanName.fullName.formatted}. Provide executive summary, career blueprint, karmic opportunities, and remedial practices. Keep tone authoritative, refined, and non-prescriptive.`;

      const response = await fetch(proxyUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt }),
      });

      if (response.ok) {
        const data = await response.json();
        if (data && data.dossier) {
          return data.dossier;
        }
      }
    } catch (err) {
      console.warn("Gemini proxy call failed, falling back to deterministic synthesis:", err);
    }
  }

  // High-fidelity synthesized deep analysis
  return {
    executiveSummary: `${report.input.fullName} operates under the sovereign synthesis of Mulank ${report.hero.mulank.formatted} (${report.hero.mulank.planet.english}) and Bhagyank ${report.hero.bhagyank.formatted} (${report.hero.bhagyank.planet.english}). This profile signifies an individual whose primary operational instinct is governed by ${report.hero.mulank.planet.motif.toLowerCase()}, while their ultimate legacy path demands alignment with ${report.hero.bhagyank.planet.motif.toLowerCase()}. Their Chaldean name frequency ${report.hero.chaldeanName.fullName.formatted} acts as a public amplifier, ensuring their intellectual contributions command high institutional credibility.`,
    careerBlueprint: [
      `Leverage Mulank ${report.hero.mulank.root}'s core strength in ${report.lifePillars.career.strengths[0] ?? "strategic decision making"} to anchor early-mover advantage.`,
      `Structure capital and contracts around Bhagyank ${report.hero.bhagyank.root} cycles to maximize long-term asset compounding.`,
      `In commercial partnerships, prioritize high-trust autonomy rather than heavily bureaucratized reporting structures.`,
    ],
    karmicOpportunities: [
      `Auspicious multi-year compounding begins during Universal Year transitions; prioritize patient execution over rapid speculative pivoting.`,
      `Missing Lo Shu sectors (${report.loShu.missingNumbers.join(", ") || "None"}) indicate areas where conscious procedural habits must replace missing raw impulse.`,
      `Signature alignment: retain a 15°–25° upward stroke ending with an unbroken baseline to safeguard reputational authority.`,
    ],
    remedialPractices: [
      `Incorporate ${report.actionPlan.favorableFactors.favorableColors[0] ?? "gold"} accents during crucial quarterly negotiations.`,
      `Schedule major contractual milestones on personal dates: ${report.actionPlan.favorableFactors.favorableDates.slice(0, 4).join(", ")}.`,
      `Nurture personal vitality through structured physical routines tailored for Mulank ${report.hero.mulank.root}'s prana balance.`,
    ],
    generatedAt: new Date().toISOString(),
  };
}
