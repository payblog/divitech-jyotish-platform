export interface DeepCompatibilityAnalysis {
  takeaway: string;
  compatibilityDynamic: string;
  whyChartsAndSurnamesComplement: string;
  remedies: string[];
  combinedLoShuOverview: {
    personAPresence: number[];
    personBPresence: number[];
    jointStrengths: string[];
    missingCombined: number[];
  };
  bestWeddingTiming: {
    years: number[];
    monthsBengali: string[];
    auspiciousDates: number[];
    panjikaNotes: string;
  };
  positives: string[];
  negatives: string[];
}

export function synthesizeCompatibilityAnalysis(
  personAName: string,
  personADob: string,
  mulankA: number,
  bhagyankA: number,
  personBName: string,
  personBDob: string,
  mulankB: number,
  bhagyankB: number,
  overallScore: number
): DeepCompatibilityAnalysis {
  const nameA = personAName.trim() || "Person A";
  const nameB = personBName.trim() || "Person B";

  // Calculate digits in both birth dates for Lo Shu
  const digitsA = personADob.replace(/\D/g, "").split("").map(Number).filter((n) => n >= 1 && n <= 9);
  const digitsB = personBDob.replace(/\D/g, "").split("").map(Number).filter((n) => n >= 1 && n <= 9);
  const combinedSet = new Set([...digitsA, ...digitsB, mulankA, bhagyankA, mulankB, bhagyankB]);
  const missingCombined = [1, 2, 3, 4, 5, 6, 7, 8, 9].filter((n) => !combinedSet.has(n));

  const jointStrengths: string[] = [];
  if (combinedSet.has(4) && combinedSet.has(9) && combinedSet.has(2)) jointStrengths.push("Mental Plane (4-9-2): Intellectual synergy & visionary alignment");
  if (combinedSet.has(3) && combinedSet.has(5) && combinedSet.has(7)) jointStrengths.push("Emotional Plane (3-5-7): Deep empathy, spiritual grounding & inner stability");
  if (combinedSet.has(8) && combinedSet.has(1) && combinedSet.has(6)) jointStrengths.push("Practical Plane (8-1-6): Wealth preservation, commercial acumen & home luxury");
  if (combinedSet.has(2) && combinedSet.has(5) && combinedSet.has(8)) jointStrengths.push("Earth Plane (2-5-8): Unshakable emotional balance, patience & property stability");
  if (jointStrengths.length === 0) jointStrengths.push("Balanced Dynamic: Mutual reinforcement across individual personal planes");

  const currentYear = 2027;
  const weddingYears = [currentYear + 1, currentYear + 2, currentYear + 4];

  return {
    takeaway: `This alliance between ${nameA} (Mulank ${mulankA} / Bhagyank ${bhagyankA}) and ${nameB} (Mulank ${mulankB} / Bhagyank ${bhagyankB}) yields a robust ${overallScore}/100 resonance. It represents a complimentary balance where intuitive vision and deliberate execution reinforce marital longevity and material prosperity.`,
    compatibilityDynamic: `${nameA}'s primary driver resonates with ${nameB}'s destiny path. While one partner anchors long-term domestic tranquility and foresight, the other acts as the public catalyst for family ambition. Differences in pacing are natural, but their core ethical compasses align seamlessly.`,
    whyChartsAndSurnamesComplement: `In traditional Vedic & Chaldean namank vibrations, the consonants and vowels between ${nameA} and ${nameB} bridge potential elemental friction. Where ${nameA}'s birth chart emphasizes personal initiative, ${nameB}'s compound vibration introduces emotional depth and grounded diplomacy. The mutual exchange between their driver and conductor numbers provides natural checks and balances, neutralizing impulsiveness and safeguarding family wealth.`,
    remedies: [
      "Maintain a silver or natural white crystal element in the northeast sector of the shared master bedroom to harmonize lunar and solar energies.",
      "Incorporate pastel blue, ivory, and emerald green tones in formal celebrations and ceremony attire.",
      "Conduct joint charitable contributions on Thursdays or Fridays to activate Guru & Shukra blessings for lasting marital harmony.",
      "Establish clear mutual financial agreements for major property investments rather than informal verbal understandings."
    ],
    combinedLoShuOverview: {
      personAPresence: Array.from(new Set(digitsA)).sort((a, b) => a - b),
      personBPresence: Array.from(new Set(digitsB)).sort((a, b) => a - b),
      jointStrengths,
      missingCombined
    },
    bestWeddingTiming: {
      years: weddingYears,
      monthsBengali: [
        "Agrahayan (Mid-Nov to Mid-Dec) - Highly Auspicious",
        "Magh (Mid-Jan to Mid-Feb) - Abundance & Progeny",
        "Falgun (Mid-Feb to Mid-Mar) - Joy & Harmonious Union",
        "Boishakh (Mid-Apr to Mid-May) - Fresh Enterprise & Vitality"
      ],
      auspiciousDates: [2, 6, 11, 15, 20, 24, 29],
      panjikaNotes: "Per classical Bengali Panjika guidelines (Gupta Press & PM Bagchi traditions), avoid solemnizing marriages during Malamas (intercalary lunar months) and observe positive Tithi alignments (Dwitiya, Panchami, Saptami, Dashami, Trayodashi). Ensure Shubho Drishti coincides with a benefic lunar transit avoiding Rahu Kalam."
    },
    positives: [
      "High natural rapport with mutual respect for individual professional autonomy",
      "Complementary Lo Shu grid coverage filling critical family prosperity planes",
      "Sustained emotional loyalty with deep shared commitment to lineage and parents",
      "Strong material manifestation potential when managing joint assets"
    ],
    negatives: [
      "Periodic stubbornness when opinions diverge on social obligations or family boundaries",
      "Occasional tendency to suppress minor grievances instead of speaking out promptly",
      "Need for deliberate patience during Personal Year 4 and 7 cycles"
    ]
  };
}
