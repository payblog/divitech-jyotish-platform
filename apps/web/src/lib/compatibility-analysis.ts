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
  const nameA = personAName.trim() || "1st Person";
  const nameB = personBName.trim() || "2nd Person";

  // Calculate digits in both birth dates for Lo Shu
  const digitsA = personADob.replace(/\D/g, "").split("").map(Number).filter((n) => n >= 1 && n <= 9);
  const digitsB = personBDob.replace(/\D/g, "").split("").map(Number).filter((n) => n >= 1 && n <= 9);
  const combinedSet = new Set([...digitsA, ...digitsB, mulankA, bhagyankA, mulankB, bhagyankB]);
  const missingCombined = [1, 2, 3, 4, 5, 6, 7, 8, 9].filter((n) => !combinedSet.has(n));

  const jointStrengths: string[] = [];
  if (combinedSet.has(4) && combinedSet.has(9) && combinedSet.has(2)) jointStrengths.push("Mental Harmony (4-9-2): You think on the same wavelength and make smart life decisions together.");
  if (combinedSet.has(3) && combinedSet.has(5) && combinedSet.has(7)) jointStrengths.push("Emotional Bond (3-5-7): High empathy, deep friendship, and peaceful understanding.");
  if (combinedSet.has(8) && combinedSet.has(1) && combinedSet.has(6)) jointStrengths.push("Practical & Financial (8-1-6): Strong ability to save money, build a good home, and live comfortably.");
  if (combinedSet.has(2) && combinedSet.has(5) && combinedSet.has(8)) jointStrengths.push("Grounding & Stability (2-5-8): Dependable, patient, and good with long-term family investments.");
  if (jointStrengths.length === 0) jointStrengths.push("Balanced Relationship: You naturally balance each other's strengths and weaknesses.");

  const currentYear = 2027;
  const weddingYears = [currentYear + 1, currentYear + 2, currentYear + 4];

  // Plain-language interpretation
  const quality = overallScore >= 80 ? "very strong and natural" : overallScore >= 65 ? "warm and balanced" : "workable with good mutual adjustments";

  return {
    takeaway: `Your relationship score is ${overallScore}/100, which means this match is ${quality}. ${nameA} and ${nameB} bring complementary energies: where one leads, the other supports, helping both of you build a secure, loving, and prosperous life together.`,
    compatibilityDynamic: `In daily life, ${nameA} brings clarity, motivation, and planning, while ${nameB} adds warmth, care, and practical balance. Whenever big decisions or family matters come up, talking things through calmly will keep misunderstandings away.`,
    whyChartsAndSurnamesComplement: `Your birth numbers and names support each other well. When ${nameA} feels rushed or stressed, ${nameB} helps calm the situation down. Likewise, when ${nameB} needs encouragement or a quick push to move forward, ${nameA} provides that positive confidence. This natural give-and-take keeps the relationship peaceful and grounded.`,
    remedies: [
      "Keep a small silver bowl or natural crystal on your bedroom side table or northeast corner to keep peace and peaceful sleep.",
      "Wear soft pleasing colors like light blue, cream, light green, or white during special occasions and important discussions.",
      "Feed stray animals, birds, or donate food to those in need together on Thursdays or Fridays to invite blessings and positive family luck.",
      "Keep major family budgeting and property decisions transparent — write things down together so both feel valued and secure."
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
        "Agrahayan (Nov - Dec): Brings family peace and steady prosperity",
        "Magh (Jan - Feb): Highly auspicious for family blessings and good health",
        "Falgun (Feb - Mar): Celebrates joy, love, and sweet understanding",
        "Boishakh (Apr - May): Auspicious for fresh beginnings and steady growth"
      ],
      auspiciousDates: [2, 6, 11, 15, 20, 24, 29],
      panjikaNotes: "As per traditional Bengali Panjika rules, make sure to pick an auspicious Tithi (such as Dwitiya, Panchami, Saptami, or Dashami) during the bright lunar phase (Shukla Paksha), and avoid the inauspicious Malamas period for the wedding ceremony."
    },
    positives: [
      "Natural warmth and mutual respect for each other's opinions and personal space",
      "Together your combined numbers cover all key life areas: emotional bonding, smart planning, and financial stability",
      "Strong dedication to family, parents, and building a happy peaceful home",
      "Good financial growth when you plan and invest together"
    ],
    negatives: [
      "Both can occasionally be stubborn if emotions run high — give each other 10 minutes to cool off before resolving an argument",
      "Don't bottle up minor irritations; sharing small feelings early prevents bigger arguments later",
      "During busy work periods, make conscious time for simple dates and daily conversations"
    ]
  };
}
