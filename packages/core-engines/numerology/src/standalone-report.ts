import { calculateChaldean } from "./chaldean.ts";
import { DEFAULT_RULE_PACK } from "./defaults.ts";
import { parseDob, reduceNumber, toDigits } from "./reduction.ts";
import type {
  NumerologyRulePack,
  SingleDigit,
} from "./types.ts";

export interface ChaldeanNameBreakdown {
  raw: string;
  normalized: string;
  compound: number;
  root: SingleDigit;
  formatted: string;
  planet: {
    sanskrit: string;
    english: string;
    motif: string;
  };
  letterBreakdown: Array<{ letter: string; value: number }>;
}

export interface ChaldeanAnalysisResult {
  fullName: ChaldeanNameBreakdown;
  firstName?: ChaldeanNameBreakdown;
  surname?: ChaldeanNameBreakdown;
}

export interface LoShuCell {
  number: number;
  count: number;
  sources: {
    dob: number;
    bhagyank: number;
  };
  status: "missing" | "present" | "repeated";
  suppliedBy: string[]; // e.g. ["First Name", "Full Name"] if root equals this missing number
  element: string;
  direction: string;
  significance: string;
}

export interface LoShuPlane {
  id: string;
  name: string;
  numbers: [number, number, number];
  isComplete: boolean;
  presentCount: number;
  description: string;
  meaning: string;
}

export interface LoShuAnalysisResult {
  /** 3x3 grid arranged by rows: Row 1 = [4, 9, 2], Row 2 = [3, 5, 7], Row 3 = [8, 1, 6] */
  grid: LoShuCell[][];
  flatGrid: Record<number, LoShuCell>;
  presentNumbers: number[];
  repeatedNumbers: number[];
  missingNumbers: number[];
  planes: LoShuPlane[];
  completedPlanes: LoShuPlane[];
}

export interface FiveYearForecastItem {
  year: number;
  universalYearValue: number;
  universalYearFormula: string;
  personalYear: SingleDigit;
  compound: number;
  calculationFormula: string;
  planet: {
    sanskrit: string;
    english: string;
    motif: string;
  };
  outlookBadge: "Excellent" | "Very Good" | "Supportive" | "Completion" | "Careful";
  energyScore: number; // 0 - 100
  whatToExpect: string;
  actionPlan: string;
}

export interface LifePillarsResult {
  career: {
    title: string;
    rulingInfluence: string;
    strengths: string[];
    guidance: string;
  };
  money: {
    title: string;
    financialTendency: string;
    strengths: string[];
    guidance: string;
  };
  health: {
    title: string;
    vulnerabilities: string[];
    vitalityAdvice: string;
    guidance: string;
  };
  love: {
    title: string;
    relationshipDynamic: string;
    strengths: string[];
    guidance: string;
  };
}

export interface PracticalActionPlan {
  nameAndSignatureGuidance: {
    nameAnalysis: string;
    signatureRecommendation: string;
  };
  remediesForMissingNumbers: Array<{
    number: number;
    area: "Health" | "Wealth" | "Mind" | "Relationship";
    practicalAdjustment: string;
  }>;
  favorableFactors: {
    favorableDates: number[];
    favorableWeekdays: string[];
    favorableColors: string[];
    unfavorableDates: number[];
    unfavorableColors: string[];
    luckyAssetTotals: number[]; // e.g. house/car number sums to reduce to 1, 5, or 6
  };
  coreLifePrinciple: string;
}

export interface StandaloneReportProfile {
  fullName: string;
  dob: string; // DD-MM-YYYY or YYYY-MM-DD
  referenceYear?: number; // defaults to 2027
}

export interface StandaloneReportResult {
  input: {
    fullName: string;
    dob: string;
    parsedDob: { day: number; month: number; year: number; iso: string };
    referenceYear: number;
  };
  hero: {
    mulank: {
      root: SingleDigit;
      compound: number;
      formatted: string;
      isMaster: boolean;
      planet: { sanskrit: string; english: string; motif: string };
      formula: string;
    };
    bhagyank: {
      root: SingleDigit;
      compound: number;
      formatted: string;
      planet: { sanskrit: string; english: string; motif: string };
      formula: string;
    };
    chaldeanName: {
      fullName: ChaldeanNameBreakdown;
      firstName?: ChaldeanNameBreakdown;
      surname?: ChaldeanNameBreakdown;
      formula: string;
    };
    coreEssence: string;
  };
  summaryTable: Array<{
    numberType: string;
    calculation: string;
    valueAndPlanet: string;
    keyMeaning: string;
  }>;
  lifePillars: LifePillarsResult;
  loShu: LoShuAnalysisResult;
  fiveYearForecast: FiveYearForecastItem[];
  actionPlan: PracticalActionPlan;
  generatedAt: string;
}

const LO_SHU_METADATA: Record<
  number,
  { element: string; direction: string; significance: string }
> = {
  1: { element: "Water", direction: "North", significance: "Career, communication, planning & vitality" },
  2: { element: "Earth", direction: "South-West", significance: "Relationships, sensitivity, balance & marriage" },
  3: { element: "Wood", direction: "East", significance: "Knowledge, expansion, creativity & family legacy" },
  4: { element: "Wood", direction: "South-East", significance: "Discipline, order, wealth stability & practicality" },
  5: { element: "Earth", direction: "Center", significance: "Core balance, adaptability, freedom & resilience" },
  6: { element: "Metal", direction: "North-West", significance: "Luxury, responsibility, domestic peace & helpful mentors" },
  7: { element: "Metal", direction: "West", significance: "Spirituality, analytical depth, research & intuition" },
  8: { element: "Earth", direction: "North-East", significance: "Perseverance, intuition, steady ambition & justice" },
  9: { element: "Fire", direction: "South", significance: "Recognition, energy, ambition, passion & social impact" },
};

const PLANET_DATA: Record<number, { sanskrit: string; english: string; motif: string }> = {
  1: { sanskrit: "Surya", english: "Sun", motif: "Initiative, leadership, vision & sovereignty" },
  2: { sanskrit: "Chandra", english: "Moon", motif: "Empathy, intuition, cooperation & adaptability" },
  3: { sanskrit: "Guru", english: "Jupiter", motif: "Wisdom, expansion, guidance & moral authority" },
  4: { sanskrit: "Rahu", english: "North Node", motif: "Unconventional brilliance, focus, discipline & structure" },
  5: { sanskrit: "Budha", english: "Mercury", motif: "Agility, commerce, persuasion & communication" },
  6: { sanskrit: "Shukra", english: "Venus", motif: "Harmony, luxury, creativity, beauty & responsibility" },
  7: { sanskrit: "Ketu", english: "South Node", motif: "Introspection, research, discernment & mystical depth" },
  8: { sanskrit: "Shani", english: "Saturn", motif: "Endurance, karma, organization, justice & mastery" },
  9: { sanskrit: "Mangal", english: "Mars", motif: "Courage, dynamic drive, zeal & protective strength" },
};

function getPlanet(root: number): { sanskrit: string; english: string; motif: string } {
  return PLANET_DATA[root] ?? { sanskrit: "Surya", english: "Sun", motif: "Initiative & clarity" };
}

/**
 * Normalizes input date from DD-MM-YYYY or YYYY-MM-DD into a standard ISO date string
 */
export function normalizeInputDate(dateStr: string): string {
  const trimmed = dateStr.trim();
  const ddmmyyyy = /^(\d{1,2})[-/.](\d{1,2})[-/.](\d{4})$/;
  const match = trimmed.match(ddmmyyyy);
  if (match && match[1] && match[2] && match[3]) {
    const day = match[1].padStart(2, "0");
    const month = match[2].padStart(2, "0");
    const year = match[3];
    return `${year}-${month}-${day}`;
  }
  return trimmed;
}

/**
 * Perform Chaldean breakdown for First Name, Surname and Full Name
 */
export function analyzeChaldeanNames(
  fullNameStr: string,
  rulePack: NumerologyRulePack = DEFAULT_RULE_PACK
): ChaldeanAnalysisResult {
  const parts = fullNameStr.trim().split(/\s+/).filter((p) => p.replace(/[^A-Za-z]/g, "").length > 0);

  const formatBreakdown = (name: string): ChaldeanNameBreakdown => {
    const c = calculateChaldean(name, rulePack);
    const planet = getPlanet(c.value);
    return {
      raw: name,
      normalized: c.normalizedName,
      compound: c.compound,
      root: c.value,
      formatted: `${c.compound}/${c.value}`,
      planet,
      letterBreakdown: c.letterBreakdown.map((lb) => ({ letter: lb.letter, value: lb.value })),
    };
  };

  const fullName = formatBreakdown(fullNameStr);
  let firstName: ChaldeanNameBreakdown | undefined;
  let surname: ChaldeanNameBreakdown | undefined;

  const firstPart = parts[0];
  const lastPart = parts[parts.length - 1];

  if (parts.length > 1 && firstPart && lastPart) {
    firstName = formatBreakdown(firstPart);
    surname = formatBreakdown(lastPart);
  } else if (parts.length === 1 && firstPart) {
    firstName = formatBreakdown(firstPart);
  }

  return { fullName, firstName, surname };
}

/**
 * Compute Lo Shu Grid Matrix (3x3)
 * Row 1: 4 | 9 | 2
 * Row 2: 3 | 5 | 7
 * Row 3: 8 | 1 | 6
 */
export function calculateLoShuGrid(
  dobIso: string,
  bhagyankRoot: number,
  suppliedByMap: Record<number, string[]> = {}
): LoShuAnalysisResult {
  const parsed = parseDob(dobIso);
  const dobDigits = toDigits(parsed.iso);

  const countMap: Record<number, { dob: number; bhagyank: number }> = {
    1: { dob: 0, bhagyank: 0 },
    2: { dob: 0, bhagyank: 0 },
    3: { dob: 0, bhagyank: 0 },
    4: { dob: 0, bhagyank: 0 },
    5: { dob: 0, bhagyank: 0 },
    6: { dob: 0, bhagyank: 0 },
    7: { dob: 0, bhagyank: 0 },
    8: { dob: 0, bhagyank: 0 },
    9: { dob: 0, bhagyank: 0 },
  };

  // Count full DOB digits (excluding zeros)
  for (const digit of dobDigits) {
    if (digit >= 1 && digit <= 9 && countMap[digit]) {
      countMap[digit].dob += 1;
    }
  }

  // Include Bhagyank digit
  if (bhagyankRoot >= 1 && bhagyankRoot <= 9 && countMap[bhagyankRoot]) {
    countMap[bhagyankRoot].bhagyank += 1;
  }

  const flatGrid: Record<number, LoShuCell> = {};
  const presentNumbers: number[] = [];
  const repeatedNumbers: number[] = [];
  const missingNumbers: number[] = [];

  for (let n = 1; n <= 9; n += 1) {
    const sources = countMap[n] ?? { dob: 0, bhagyank: 0 };
    const totalCount = sources.dob + sources.bhagyank;
    const meta = LO_SHU_METADATA[n] ?? { element: "Earth", direction: "Center", significance: "Vitality" };
    const status: LoShuCell["status"] = totalCount === 0 ? "missing" : totalCount > 1 ? "repeated" : "present";

    if (totalCount === 0) {
      missingNumbers.push(n);
    } else if (totalCount === 1) {
      presentNumbers.push(n);
    } else {
      presentNumbers.push(n);
      repeatedNumbers.push(n);
    }

    flatGrid[n] = {
      number: n,
      count: totalCount,
      sources,
      status,
      suppliedBy: suppliedByMap[n] ?? [],
      element: meta.element,
      direction: meta.direction,
      significance: meta.significance,
    };
  }

  const getCell = (num: number): LoShuCell =>
    flatGrid[num] ?? {
      number: num,
      count: 0,
      sources: { dob: 0, bhagyank: 0 },
      status: "missing",
      suppliedBy: [],
      element: "Earth",
      direction: "Center",
      significance: "",
    };

  // Traditional Lo Shu arrangement
  const grid: LoShuCell[][] = [
    [getCell(4), getCell(9), getCell(2)], // Row 1
    [getCell(3), getCell(5), getCell(7)], // Row 2
    [getCell(8), getCell(1), getCell(6)], // Row 3
  ];

  // Classic Planes Definition
  const planeDefs: Array<{
    id: string;
    name: string;
    numbers: [number, number, number];
    description: string;
    meaning: string;
  }> = [
    {
      id: "mental",
      name: "Mental Plane (4-9-2)",
      numbers: [4, 9, 2],
      description: "Intellectual retention, sharp memory & theoretical planning",
      meaning: "Exceptional analytical acumen, strategic thinking, and cognitive endurance.",
    },
    {
      id: "emotional",
      name: "Emotional Plane (3-5-7)",
      numbers: [3, 5, 7],
      description: "Intuition, feelings, spiritual instincts & creative expression",
      meaning: "Deep emotional intelligence, empathy, artistic flair, and magnetic resonance.",
    },
    {
      id: "practical",
      name: "Practical Plane (8-1-6)",
      numbers: [8, 1, 6],
      description: "Execution, material mastery, practical hands-on capability",
      meaning: "Grounded business sense, relentless implementation, and organizational competence.",
    },
    {
      id: "thought",
      name: "Thought Plane (4-3-8)",
      numbers: [4, 3, 8],
      description: "Visionary ideation, planning, and systematic conceptualization",
      meaning: "Strong architectural mindset, long-term foresight, and philosophical clarity.",
    },
    {
      id: "will",
      name: "Willpower Plane (9-5-1)",
      numbers: [9, 5, 1],
      description: "Tenacity, determination, perseverance & stubborn focus",
      meaning: "Unshakable stamina to overcome obstacles; never surrenders before completion.",
    },
    {
      id: "action",
      name: "Action Plane (2-7-6)",
      numbers: [2, 7, 6],
      description: "Rapid execution, immediate action, experiential learning",
      meaning: "Translates impulse into immediate reality; learns by doing rather than over-deliberating.",
    },
    {
      id: "golden-success",
      name: "Golden / Success Plane (4-5-6)",
      numbers: [4, 5, 6],
      description: "Balance of discipline, adaptability, and prosperity",
      meaning: "High material fortune, leadership authority, and comprehensive life balance.",
    },
    {
      id: "silver-spirit",
      name: "Silver / Mystical Plane (2-5-8)",
      numbers: [2, 5, 8],
      description: "Grounded spirituality, emotional endurance, and real-estate instincts",
      meaning: "Patience, quiet prosperity, grounded roots, and intuitive discernment.",
    },
  ];

  const planes: LoShuPlane[] = planeDefs.map((p) => {
    const presentCount = p.numbers.filter((num) => (flatGrid[num]?.count ?? 0) > 0).length;
    return {
      ...p,
      isComplete: presentCount === 3,
      presentCount,
    };
  });

  const completedPlanes = planes.filter((p) => p.isComplete);

  return {
    grid,
    flatGrid,
    presentNumbers,
    repeatedNumbers,
    missingNumbers,
    planes,
    completedPlanes,
  };
}

/**
 * 2027–2031 5-Year Personal Year Forecast
 */
export function calculateFiveYearForecast(
  dobIso: string,
  startYear: number = 2027
): FiveYearForecastItem[] {
  const parsed = parseDob(dobIso);
  const dayRoot = reduceNumber(parsed.day, { preserveMaster: false }).root;
  const monthRoot = reduceNumber(parsed.month, { preserveMaster: false }).root;

  const forecast: FiveYearForecastItem[] = [];

  for (let y = startYear; y < startYear + 5; y += 1) {
    const yearDigits = toDigits(String(y));
    const yearSum = yearDigits.reduce((acc, d) => acc + d, 0);
    const universalYear = reduceNumber(yearSum, { preserveMaster: false }).root;

    const compound = dayRoot + monthRoot + universalYear;
    const pyReduced = reduceNumber(compound, { preserveMaster: false }).root as SingleDigit;
    const planet = getPlanet(pyReduced);

    let outlookBadge: FiveYearForecastItem["outlookBadge"] = "Supportive";
    let energyScore = 75;
    let whatToExpect = "";
    let actionPlan = "";

    switch (pyReduced) {
      case 1:
        outlookBadge = "Excellent";
        energyScore = 95;
        whatToExpect = "A brand-new 9-year evolutionary cycle begins. Fresh leadership opportunities, pioneering ideas, and renewed personal vitality take center stage.";
        actionPlan = "Plant seeds aggressively. Launch personal ventures, take bold initiatives, assert independence, and set 9-year foundations.";
        break;
      case 2:
        outlookBadge = "Supportive";
        energyScore = 70;
        whatToExpect = "A year of diplomacy, patience, emotional deepening, and partnership building. Rapid visible momentum pauses for quiet subterranean growth.";
        actionPlan = "Cultivate strategic alliances. Avoid abrasive confrontations, listen intently, negotiate collaborative agreements, and nurture inner peace.";
        break;
      case 3:
        outlookBadge = "Very Good";
        energyScore = 88;
        whatToExpect = "Creative flowering, social radiance, communication breakthroughs, and optimism. Self-expression and public presence expand dramatically.";
        actionPlan = "Write, speak, market, and express your core message. Network warmly, invest in joyful creative crafts, but guard against scattered attention.";
        break;
      case 4:
        outlookBadge = "Careful";
        energyScore = 65;
        whatToExpect = "A demanding, structural year of rigorous discipline, practical systems, health routines, and diligent groundwork. Demands sustained focus.";
        actionPlan = "Consolidate finances, organize contracts, attend to physical wellness, and build resilient infrastructure. Reject get-rich-quick shortcuts.";
        break;
      case 5:
        outlookBadge = "Excellent";
        energyScore = 92;
        whatToExpect = "Pivotal transformation, dynamic travel, unexpected horizon shifts, and newfound personal freedom. Stagnant routines dissolve rapidly.";
        actionPlan = "Embrace calculated risks and flexible pivots. Modernize workflows, explore international or cross-domain avenues, but guard against impulsiveness.";
        break;
      case 6:
        outlookBadge = "Very Good";
        energyScore = 85;
        whatToExpect = "Home, family responsibility, community mentorship, and aesthetic enrichment flourish. Deep duty toward loved ones and trusted circles.";
        actionPlan = "Invest in home harmony, family relationships, trusted client retention, and team welfare. Resolve outstanding interpersonal friction with grace.";
        break;
      case 7:
        outlookBadge = "Supportive";
        energyScore = 68;
        whatToExpect = "Sabbatical energy, research, spiritual introspection, and deep analytical learning. Commercial speed yields to quiet intellectual depth.";
        actionPlan = "Prioritize reflective study, audit past decisions, engage in meditation, and upskill specialized knowledge. Avoid hurried major financial speculations.";
        break;
      case 8:
        outlookBadge = "Excellent";
        energyScore = 96;
        whatToExpect = "Peak commercial execution, karmic harvest, leadership authority, and financial recognition. A powerful year for executive milestones.";
        actionPlan = "Step decisively into authority. Close major contracts, demand fair market valuation for your expertise, manage risk with integrity, and lead.";
        break;
      case 9:
        outlookBadge = "Completion";
        energyScore = 72;
        whatToExpect = "Culmination of the 9-year cycle. Release of outlived projects, compassionate closure, philanthropic clarity, and preparing clean slate.";
        actionPlan = "Declutter commitments, forgive past debts, tie loose ends, and avoid starting unvetted 10-year commitments. Celebrate what you have mastered.";
        break;
    }

    forecast.push({
      year: y,
      universalYearValue: universalYear,
      universalYearFormula: `${yearDigits.join("+")} = ${yearSum} -> ${universalYear}`,
      personalYear: pyReduced,
      compound,
      calculationFormula: `${dayRoot}(Day) + ${monthRoot}(Month) + ${universalYear}(Univ Year ${y}) = ${compound} -> ${pyReduced}`,
      planet,
      outlookBadge,
      energyScore,
      whatToExpect,
      actionPlan,
    });
  }

  return forecast;
}

/**
 * Generates Life Pillars Analysis (Career, Money, Health, Love)
 */
export function generateLifePillars(
  mulankRoot: SingleDigit,
  bhagyankRoot: SingleDigit,
  _missingNumbers: number[]
): LifePillarsResult {
  const mulankPlanet = getPlanet(mulankRoot);

  const careerMap: Record<SingleDigit, { strengths: string[]; guidance: string }> = {
    1: {
      strengths: ["Autonomous leadership", "Pioneering innovation", "Executive decision-making"],
      guidance: "Thrives when holding ultimate responsibility or steering visionary direction. Avoid subordinate or micro-managed positions.",
    },
    2: {
      strengths: ["Diplomatic mediation", "Strategic advisory", "Intuitive stakeholder alignment"],
      guidance: "Excels in high-trust partnerships, client counseling, and creative collaborations where nuanced empathy is an asset.",
    },
    3: {
      strengths: ["Communication & branding", "Mentorship & teaching", "Creative conceptualization"],
      guidance: "Flourishes in knowledge industries, media, education, and strategic consulting where verbal and philosophical clarity lead.",
    },
    4: {
      strengths: ["Complex systems architecture", "Technical precision", "Operational resilience"],
      guidance: "Dominates engineering, finance, legal structuring, and enterprise operations where meticulous order safeguards longevity.",
    },
    5: {
      strengths: ["Agile commercial trading", "Multi-domain growth", "Persuasive storytelling"],
      guidance: "Best suited for fast-moving environments, marketing, sales leadership, tech startups, and international market expansion.",
    },
    6: {
      strengths: ["Aesthetic design mastery", "Community stewardship", "High-end luxury & hospitality"],
      guidance: "Natural authority in hospitality, premium brand management, medicine, creative arts, and trust-centered professional services.",
    },
    7: {
      strengths: ["Analytical research", "Deep technical diagnostics", "Philosophical strategy"],
      guidance: "Outstanding in R&D, data science, specialized consultancy, investigative analysis, and spiritual or academic authorship.",
    },
    8: {
      strengths: ["Large-scale governance", "Institutional asset management", "Tenacious execution"],
      guidance: "Built for executive corporate leadership, real estate, industrial infrastructure, fund management, and organizational scale.",
    },
    9: {
      strengths: ["Inspirational motivation", "Public interest advocacy", "High-stakes crisis control"],
      guidance: "Thrives when championing a noble, impact-driven cause, leading humanitarian initiatives, defense, or transformative cultural campaigns.",
    },
  };

  const moneyMap: Record<SingleDigit, { tendency: string; strengths: string[]; guidance: string }> = {
    1: {
      tendency: "Wealth driven by proprietary ownership, direct equity, and original creation.",
      strengths: ["Clear risk tolerance", "Early-mover advantage"],
      guidance: "Retain ownership stakes; avoid speculative partnerships where you lack voting veto.",
    },
    2: {
      tendency: "Fluctuating liquidity linked to emotional state and cooperative ventures.",
      strengths: ["Conservative budgeting", "Collaborative capital syndication"],
      guidance: "Automate steady index and fixed-income investments to protect against impulsive emotional expenditure.",
    },
    3: {
      tendency: "Abundance through intellectual capital, advisory honorariums, and creative royalties.",
      strengths: ["Multiple monetization channels", "Optimistic expansion"],
      guidance: "Work with a trusted financial planner to institute rigorous expense caps during windfall seasons.",
    },
    4: {
      tendency: "Methodical wealth accumulation through real assets, disciplined savings, and endurance.",
      strengths: ["Impenetrable due diligence", "Long-term compounding"],
      guidance: "Avoid overly rigid liquidity hoarding; allocate a calculated percentage into modern high-growth instruments.",
    },
    5: {
      tendency: "Dynamic, fluctuating wealth through versatile ventures, trading, and innovation.",
      strengths: ["Spotting market anomalies", "Quick monetization"],
      guidance: "Lock windfalls immediately into illiquid or defensive assets so quick profits are not re-gambled on impulsive bets.",
    },
    6: {
      tendency: "Magnet for family prosperity, comfort assets, and relationship-driven patronage.",
      strengths: ["Appreciating lifestyle assets", "Generous client goodwill"],
      guidance: "Distinguish personal generosity from business balance sheets. Do not overextend guarantees on behalf of others.",
    },
    7: {
      tendency: "Unconventional wealth path; money flows as a secondary byproduct of mastery.",
      strengths: ["Detached clarity", "Value-driven negotiation"],
      guidance: "Ensure formal legal contracts govern all intellectual property, as you may otherwise overlook commercial fine print.",
    },
    8: {
      tendency: "Major scale wealth creation, heavy asset accumulation, and institutional capital.",
      strengths: ["Patience for large compounding cycles", "Operational leverage"],
      guidance: "Avoid litigious shortcuts. Highest prosperity materializes after ethical endurance tests in your mature decades.",
    },
    9: {
      tendency: "Generous money circulation; wealth expands through large social and philanthropic impact.",
      strengths: ["Audacious fundraising capacity", "Broad societal goodwill"],
      guidance: "Set up impenetrable trusts and emergency reserves so humanitarian generosity does not undermine personal security.",
    },
  };

  const healthMap: Record<SingleDigit, { vulnerabilities: string[]; vitalityAdvice: string; guidance: string }> = {
    1: {
      vulnerabilities: ["Heart & circulatory strain", "Hypertension", "Eye fatigue"],
      vitalityAdvice: "Daily morning sunlight exposure, regular cardiovascular movement, and conscious stress de-escalation.",
      guidance: "Avoid excessive solar heat and anger-induced blood pressure spikes. Practice cooling breathwork.",
    },
    2: {
      vulnerabilities: ["Digestive sensitivity", "Sleep disturbances", "Water retention"],
      vitalityAdvice: "Somatic grounding, pristine hydration, and consistent evening wind-down rituals.",
      guidance: "Limit cold, stagnant foods; protect emotional boundaries against psychosomatic digestion issues.",
    },
    3: {
      vulnerabilities: ["Liver metabolism", "Sciatic tension", "Throat & vocal fatigue"],
      vitalityAdvice: "Clean plant-focused nutrition, regular liver detox routines, and throat chakra care.",
      guidance: "Avoid excessive rich, greasy foods; ensure restorative physical downtime between intense creative sprints.",
    },
    4: {
      vulnerabilities: ["Nervous system strain", "Respiratory sensitivity", "Musculoskeletal rigidity"],
      vitalityAdvice: "Gentle daily stretching, yoga, grounding barefoot on soil, and rhythmic sleep schedules.",
      guidance: "Counter sudden anxiety spikes with rhythmic diaphragmatic breathing and structured rest.",
    },
    5: {
      vulnerabilities: ["Adrenal exhaustion", "Restless insomnia", "Hyperactive nervous system"],
      vitalityAdvice: "Strict digital sunsets, adaptogenic herbs, and mindful stillness meditation.",
      guidance: "Temper stimulant consumption (caffeine, excessive screen stimulation) to preserve nervous stability.",
    },
    6: {
      vulnerabilities: ["Throat & vocal tract", "Renal balance", "Metabolic indulgence"],
      vitalityAdvice: "Nutrient-dense clean hydration, regular lymphatic drainage, and aesthetic outdoor walks.",
      guidance: "Moderate refined sugar and rich dairy intake. Protect emotional well-being from family caretaker fatigue.",
    },
    7: {
      vulnerabilities: ["Allergies & skin sensitivities", "Mental overthinking", "Subconscious fatigue"],
      vitalityAdvice: "Solitary nature retreats, clean water immersion, and mindfulness journaling.",
      guidance: "Prioritize uninterrupted restorative sleep away from electromagnetic clutter and late-night research.",
    },
    8: {
      vulnerabilities: ["Joint stiffness & teeth", "Chronic sluggish digestion", "Spinal lower back tension"],
      vitalityAdvice: "Warm nourishing foods, regular chiropractic alignment, and progressive strength conditioning.",
      guidance: "Guard against chronic physical exhaustion. Incorporate regular warm oil massage and joint mobility.",
    },
    9: {
      vulnerabilities: ["Inflammation & fevers", "Acid reflux", "Accident proneness from haste"],
      vitalityAdvice: "Cooling dietary practices, structured athletic outlets for martial energy, and deliberate pacing.",
      guidance: "Slow down when operating machinery or navigating transit. Channel passionate energy into disciplined workouts.",
    },
  };

  const loveMap: Record<SingleDigit, { dynamic: string; strengths: string[]; guidance: string }> = {
    1: {
      dynamic: "Seeks an equal partner who respects independence and shares mutual executive ambitions.",
      strengths: ["Fierce loyalty", "Protective warmth"],
      guidance: "Learn to yield decision-making authority in domestic matters. Partnership is an alliance, not a hierarchy.",
    },
    2: {
      dynamic: "Deeply devoted, sensitive companion prioritizing tenderness and continuous reassurance.",
      strengths: ["Profound empathy", "Nurturing domestic harmony"],
      guidance: "Avoid passive-aggressive withdrawal when hurt; state your emotional needs with transparent confidence.",
    },
    3: {
      dynamic: "Vibrant, intellectually stimulating bond enriched by humor, travel, and creative dialogue.",
      strengths: ["Playful joy", "Encouraging and inspiring spouse"],
      guidance: "Ground emotional promises in reliable daily follow-through rather than fleeting optimistic declarations.",
    },
    4: {
      dynamic: "Anchor of rock-solid dependability, traditional family security, and quiet devotion.",
      strengths: ["Steadfast commitment", "Impenetrable loyalty"],
      guidance: "Softly express affectionate words and spontaneity. Security is vital, but romantic warmth keeps passion alive.",
    },
    5: {
      dynamic: "Exciting, unconventional romance that thrives when both partners have space to explore and grow.",
      strengths: ["Spontaneous charm", "Zero boredom"],
      guidance: "Distinguish healthy personal autonomy from emotional evasion. Deep intimacy requires rooted presence.",
    },
    6: {
      dynamic: "Ideal romantic partner devoted to family sanctum, domestic beauty, and unconditional care.",
      strengths: ["Devoted parenthood", "Warm, welcoming home atmosphere"],
      guidance: "Avoid idealizing an impossible perfection standard in your spouse. Allow space for human imperfections.",
    },
    7: {
      dynamic: "Soul-to-soul connection that values intellectual depth, spiritual intimacy, and quiet companionship.",
      strengths: ["Profound mutual respect", "Freedom from superficial drama"],
      guidance: "Do not retreat into solitary emotional isolation. Keep gentle verbal channels open during challenging phases.",
    },
    8: {
      dynamic: "Formidable power partnership capable of building multigenerational family dynasties.",
      strengths: ["Unyielding protection", "Generous material stability"],
      guidance: "Leave corporate negotiation tactics outside the bedroom. Show vulnerability and emotional gentleness.",
    },
    9: {
      dynamic: "Passionate, romantic, and deeply loyal relationship governed by chivalrous devotion.",
      strengths: ["Selfless protection", "Magnanimous heart"],
      guidance: "Check reactive quick temper during domestic misunderstandings. Foster patient active listening.",
    },
  };

  const c = careerMap[mulankRoot] ?? careerMap[1];
  const m = moneyMap[bhagyankRoot] ?? moneyMap[1];
  const h = healthMap[mulankRoot] ?? healthMap[1];
  const l = loveMap[mulankRoot] ?? loveMap[1];

  return {
    career: {
      title: "Career & Strengths",
      rulingInfluence: `Mulank ${mulankRoot} (${mulankPlanet.english} / ${mulankPlanet.sanskrit}) with Destiny ${bhagyankRoot}`,
      strengths: c.strengths,
      guidance: c.guidance,
    },
    money: {
      title: "Money & Wealth",
      financialTendency: m.tendency,
      strengths: m.strengths,
      guidance: m.guidance,
    },
    health: {
      title: "Health & Vitality",
      vulnerabilities: h.vulnerabilities,
      vitalityAdvice: h.vitalityAdvice,
      guidance: h.guidance,
    },
    love: {
      title: "Love, Marriage & Family",
      relationshipDynamic: l.dynamic,
      strengths: l.strengths,
      guidance: l.guidance,
    },
  };
}

/**
 * Builds Practical Action Plan
 */
export function buildPracticalActionPlan(
  mulankRoot: SingleDigit,
  bhagyankRoot: SingleDigit,
  chaldeanRoot: SingleDigit,
  missingNumbers: number[]
): PracticalActionPlan {
  const missingRemediesMap: Record<
    number,
    { area: "Health" | "Wealth" | "Mind" | "Relationship"; adjustment: string }
  > = {
    1: {
      area: "Mind",
      adjustment: "Keep a clean water fountain or aquatic imagery in North; practice daily vocal expression or public articulation.",
    },
    2: {
      area: "Relationship",
      adjustment: "Introduce earth crystals (rose quartz, yellow jasper) in South-West; consciously practice patient active listening.",
    },
    3: {
      area: "Mind",
      adjustment: "Place lush green plants or wooden artifacts in East; commit to reading books and studying wisdom scriptures.",
    },
    4: {
      area: "Wealth",
      adjustment: "Keep wooden pen holders or green bamboo plants in South-East; maintain strict written budgets and calendar schedules.",
    },
    5: {
      area: "Wealth",
      adjustment: "Ensure the center of your living space (Brahmasthan) remains open and uncluttered; wear earth tones or green accents.",
    },
    6: {
      area: "Relationship",
      adjustment: "Wear pleasant natural fragrances, use metal wind chimes in North-West, and nurture family aesthetics with white/pastel tones.",
    },
    7: {
      area: "Health",
      adjustment: "Dedicate 15 minutes daily to solitary meditation; place white flowers or metal decor in the West quadrant.",
    },
    8: {
      area: "Wealth",
      adjustment: "Incorporate blue/earth elements in North-East; practice charitable service for underprivileged elders on Saturdays.",
    },
    9: {
      area: "Health",
      adjustment: "Enhance Southern lighting with warm crimson or red accents; engage in community leadership and maintain daily physical cardio.",
    },
  };

  const remediesForMissingNumbers = missingNumbers.map((num) => ({
    number: num,
    area: missingRemediesMap[num]?.area ?? "Mind",
    practicalAdjustment: missingRemediesMap[num]?.adjustment ?? "Maintain balanced focus in this sector.",
  }));

  const favorableDatesMap: Record<
    SingleDigit,
    { fav: number[]; unfav: number[]; weekdays: string[]; colors: string[]; unfavColors: string[]; luckyTotals: number[] }
  > = {
    1: {
      fav: [1, 10, 19, 28, 4, 13, 22, 31],
      unfav: [8, 17, 26],
      weekdays: ["Sunday", "Monday"],
      colors: ["Gold", "Orange", "Yellow", "Warm Amber"],
      unfavColors: ["Black", "Dark Navy"],
      luckyTotals: [1, 5],
    },
    2: {
      fav: [2, 11, 20, 29, 7, 16, 25],
      unfav: [8, 17, 26, 9, 18, 27],
      weekdays: ["Monday", "Sunday"],
      colors: ["White", "Cream", "Silver", "Sea Green"],
      unfavColors: ["Black", "Deep Red"],
      luckyTotals: [1, 2, 7],
    },
    3: {
      fav: [3, 12, 21, 30, 9, 18, 27],
      unfav: [6, 15, 24],
      weekdays: ["Thursday", "Tuesday"],
      colors: ["Yellow", "Saffron", "Royal Blue", "Mauve"],
      unfavColors: ["Dark Green", "Black"],
      luckyTotals: [3, 9],
    },
    4: {
      fav: [1, 10, 19, 28, 4, 13, 22, 31],
      unfav: [8, 17, 26, 9, 18, 27],
      weekdays: ["Sunday", "Saturday"],
      colors: ["Electric Blue", "Grey", "Khaki", "Fawn"],
      unfavColors: ["Black", "Crimson"],
      luckyTotals: [1, 5, 6],
    },
    5: {
      fav: [5, 14, 23, 1, 10, 19, 28],
      unfav: [],
      weekdays: ["Wednesday", "Friday"],
      colors: ["Emerald Green", "Turquoise", "White", "Pastel Grey"],
      unfavColors: ["Dark Brown"],
      luckyTotals: [5, 1, 6],
    },
    6: {
      fav: [6, 15, 24, 5, 14, 23],
      unfav: [3, 12, 21, 30],
      weekdays: ["Friday", "Tuesday"],
      colors: ["Rose Pink", "Powder Blue", "Pure White", "Silver"],
      unfavColors: ["Yellow", "Mustard"],
      luckyTotals: [6, 5],
    },
    7: {
      fav: [7, 16, 25, 2, 11, 20, 29],
      unfav: [8, 17, 26],
      weekdays: ["Monday", "Sunday"],
      colors: ["Light Green", "White", "Pale Yellow", "Lavender"],
      unfavColors: ["Jet Black", "Dark Red"],
      luckyTotals: [1, 2, 7],
    },
    8: {
      fav: [8, 17, 26, 5, 14, 23, 6, 15, 24],
      unfav: [1, 10, 19, 28, 4, 13, 22, 31],
      weekdays: ["Saturday", "Wednesday"],
      colors: ["Deep Navy", "Steel Grey", "Dark Violet", "Forest Green"],
      unfavColors: ["Fiery Red", "Bright Orange"],
      luckyTotals: [5, 6],
    },
    9: {
      fav: [9, 18, 27, 3, 12, 21, 30, 1, 10, 19, 28],
      unfav: [2, 11, 20, 29, 7, 16, 25],
      weekdays: ["Tuesday", "Thursday"],
      colors: ["Crimson", "Coral", "Maroon", "Rose"],
      unfavColors: ["Black", "Dark Green"],
      luckyTotals: [9, 1, 3],
    },
  };

  const factors = favorableDatesMap[mulankRoot] ?? favorableDatesMap[1];
  const namePlanet = getPlanet(chaldeanRoot);

  const corePrinciple = `Mastery arises from internal alignment: anchor your executive actions in Mulank ${mulankRoot}'s natural gifts, harmonize your public ventures with Bhagyank ${bhagyankRoot}'s destiny rhythm, and let conscious discipline dissolve every missing frequency.`;

  return {
    nameAndSignatureGuidance: {
      nameAnalysis: `Your Chaldean Name Number resolves to root ${chaldeanRoot} (${namePlanet.english}), acting as your public vibrational ambassador. Ensure this frequency harmonizes with your Driver (${mulankRoot}) and Destiny (${bhagyankRoot}).`,
      signatureRecommendation: "Sign with a steady upward slant of 15° to 30°, never cross out letters in your own name, and conclude with an unbroken single baseline underline to anchor financial and reputational stability.",
    },
    remediesForMissingNumbers,
    favorableFactors: {
      favorableDates: factors.fav,
      favorableWeekdays: factors.weekdays,
      favorableColors: factors.colors,
      unfavorableDates: factors.unfav,
      unfavorableColors: factors.unfavColors,
      luckyAssetTotals: factors.luckyTotals,
    },
    coreLifePrinciple: corePrinciple,
  };
}

/**
 * Master generator for Standalone Indian & Chaldean Numerology Profile
 */
export function generateStandaloneReport(
  profile: StandaloneReportProfile,
  rulePack: NumerologyRulePack = DEFAULT_RULE_PACK
): StandaloneReportResult {
  const normalizedDob = normalizeInputDate(profile.dob);
  const parsedDob = parseDob(normalizedDob);
  const refYear = profile.referenceYear ?? 2027;

  // 1. Mulank
  const mulankReduced = reduceNumber(parsedDob.day, { preserveMaster: false });
  const isMasterDay = [11, 22, 33].includes(parsedDob.day);
  const mulankRoot = mulankReduced.root as SingleDigit;
  const mulankCompound = parsedDob.day;
  const mulankFormatted = parsedDob.day > 9 ? `${mulankRoot}/${parsedDob.day}` : `${mulankRoot}`;
  const mulankPlanet = getPlanet(mulankRoot);
  const mulankFormula = parsedDob.day > 9
    ? `${toDigits(String(parsedDob.day)).join(" + ")} = ${mulankCompound} -> ${mulankRoot}`
    : `${mulankRoot}`;

  // 2. Bhagyank
  const dobDigits = toDigits(parsedDob.iso);
  const bhagyankCompound = dobDigits.reduce((acc, d) => acc + d, 0);
  const bhagyankReduced = reduceNumber(bhagyankCompound, { preserveMaster: false });
  const bhagyankRoot = bhagyankReduced.root as SingleDigit;
  const bhagyankFormatted = bhagyankCompound > 9 ? `${bhagyankRoot}/${bhagyankCompound}` : `${bhagyankRoot}`;
  const bhagyankPlanet = getPlanet(bhagyankRoot);
  const bhagyankFormula = `${dobDigits.join(" + ")} = ${bhagyankCompound} -> ${bhagyankRoot}`;

  // 3. Chaldean Name Analysis
  const chaldean = analyzeChaldeanNames(profile.fullName, rulePack);
  const chaldeanFormula = chaldean.fullName.letterBreakdown
    .map((l) => `${l.letter}(${l.value})`)
    .join(" + ") + ` = ${chaldean.fullName.compound} -> ${chaldean.fullName.root}`;

  // Check if name roots supply any missing Lo Shu digits
  const suppliedByMap: Record<number, string[]> = {};
  const recordSupplied = (root: number, label: string) => {
    if (!suppliedByMap[root]) suppliedByMap[root] = [];
    if (!suppliedByMap[root].includes(label)) suppliedByMap[root].push(label);
  };
  recordSupplied(chaldean.fullName.root, "Full Name");
  if (chaldean.firstName) recordSupplied(chaldean.firstName.root, "First Name");
  if (chaldean.surname) recordSupplied(chaldean.surname.root, "Surname");

  // 4. Lo Shu Grid
  const loShu = calculateLoShuGrid(parsedDob.iso, bhagyankRoot, suppliedByMap);

  // 5. 5-Year Forecast
  const fiveYearForecast = calculateFiveYearForecast(parsedDob.iso, refYear);

  // 6. Life Pillars
  const lifePillars = generateLifePillars(mulankRoot, bhagyankRoot, loShu.missingNumbers);

  // 7. Action Plan
  const actionPlan = buildPracticalActionPlan(
    mulankRoot,
    bhagyankRoot,
    chaldean.fullName.root,
    loShu.missingNumbers
  );

  // Core Essence Summary (2 concise sentences)
  const coreEssence = `Governed by Mulank ${mulankRoot} (${mulankPlanet.english}) and steered by Destiny Bhagyank ${bhagyankRoot} (${bhagyankPlanet.english}), your inherent drive blends ${mulankPlanet.motif.toLowerCase()} with ${bhagyankPlanet.motif.toLowerCase()}. Your Chaldean name vibration ${chaldean.fullName.formatted} (${chaldean.fullName.planet.english}) acts as a resonant catalyst, translating inner vision into enduring practical accomplishment.`;

  // Summary Table
  const summaryTable = [
    {
      numberType: "Mulank (Birth / Driver Number)",
      calculation: `Day of Birth: ${mulankFormula}`,
      valueAndPlanet: `${mulankFormatted} · ${mulankPlanet.english} (${mulankPlanet.sanskrit})`,
      keyMeaning: mulankPlanet.motif,
    },
    {
      numberType: "Bhagyank (Destiny / Conductor)",
      calculation: `Full DOB Digits: ${bhagyankFormula}`,
      valueAndPlanet: `${bhagyankFormatted} · ${bhagyankPlanet.english} (${bhagyankPlanet.sanskrit})`,
      keyMeaning: bhagyankPlanet.motif,
    },
    {
      numberType: "Chaldean Full Name (Namank)",
      calculation: `Letter Sum: ${chaldeanFormula}`,
      valueAndPlanet: `${chaldean.fullName.formatted} · ${chaldean.fullName.planet.english} (${chaldean.fullName.planet.sanskrit})`,
      keyMeaning: "Public charisma, commercial resonance, and outer world impact.",
    },
  ];

  if (chaldean.firstName) {
    summaryTable.push({
      numberType: "Chaldean First Name",
      calculation: `First Name Letters: ${chaldean.firstName.compound} -> ${chaldean.firstName.root}`,
      valueAndPlanet: `${chaldean.firstName.formatted} · ${chaldean.firstName.planet.english}`,
      keyMeaning: "Social identity, daily communication style, and first impression.",
    });
  }

  if (chaldean.surname) {
    summaryTable.push({
      numberType: "Chaldean Surname",
      calculation: `Surname Letters: ${chaldean.surname.compound} -> ${chaldean.surname.root}`,
      valueAndPlanet: `${chaldean.surname.formatted} · ${chaldean.surname.planet.english}`,
      keyMeaning: "Ancestral inheritance, family traditions, and subconscious foundation.",
    });
  }

  return {
    input: {
      fullName: profile.fullName,
      dob: profile.dob,
      parsedDob: {
        day: parsedDob.day,
        month: parsedDob.month,
        year: parsedDob.year,
        iso: parsedDob.iso,
      },
      referenceYear: refYear,
    },
    hero: {
      mulank: {
        root: mulankRoot,
        compound: mulankCompound,
        formatted: mulankFormatted,
        isMaster: isMasterDay,
        planet: mulankPlanet,
        formula: mulankFormula,
      },
      bhagyank: {
        root: bhagyankRoot,
        compound: bhagyankCompound,
        formatted: bhagyankFormatted,
        planet: bhagyankPlanet,
        formula: bhagyankFormula,
      },
      chaldeanName: {
        fullName: chaldean.fullName,
        firstName: chaldean.firstName,
        surname: chaldean.surname,
        formula: chaldeanFormula,
      },
      coreEssence,
    },
    summaryTable,
    lifePillars,
    loShu,
    fiveYearForecast,
    actionPlan,
    generatedAt: new Date().toISOString(),
  };
}
