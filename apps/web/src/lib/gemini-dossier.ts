import type { StandaloneReportResult } from "@divitech/numerology";
import type { SupportedLocale } from "@divitech/data";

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
  relationLabel: string = "Self",
  locale: SupportedLocale = "en"
): Promise<DeepGeminiDossier> {
  const proxyUrl = process.env.NEXT_PUBLIC_GEMINI_PROXY_URL;

  const langDirective =
    locale === "bn"
      ? "All output text MUST be in refined, fluent, respectful Bengali (বাংলা) language."
      : locale === "hi"
      ? "All output text MUST be in refined, fluent, respectful Hindi (हिन्दी) in Devanagari script."
      : "All output text must be in English.";

  if (proxyUrl) {
    try {
      const prompt = `Generate an executive numerology dossier for ${report.input.fullName} (${relationLabel}), DOB ${report.input.dob}. Mulank ${report.hero.mulank.formatted} (${report.hero.mulank.planet.english}), Bhagyank ${report.hero.bhagyank.formatted} (${report.hero.bhagyank.planet.english}), Chaldean Name ${report.hero.chaldeanName.fullName.formatted}. ${langDirective} Provide executive summary, career blueprint, karmic opportunities, and remedial practices. Keep tone authoritative, refined, and non-prescriptive.`;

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

  // Bengali synthesized deep analysis
  if (locale === "bn") {
    return {
      executiveSummary: `${report.input.fullName} মূলাঙ্ক ${report.hero.mulank.formatted} (${report.hero.mulank.planet.sanskrit} / চন্দ্র) এবং ভাগ্যাঙ্ক ${report.hero.bhagyank.formatted} (${report.hero.bhagyank.planet.sanskrit} / বৃহস্পতি)-এর সার্বভৌম সমন্বয়ে পরিচালিত। এই প্রোফাইলটি এমন একজন ব্যক্তিকে নির্দেশ করে যার প্রাথমিক কার্যপদ্ধতি সহানুভূতি, অন্তর্দৃষ্টি এবং সহযোগিতামূলক মনস্তত্ত্ব দ্বারা পরিচালিত, আর সামগ্রিক জীবনের পথ জ্ঞান, বিস্তার ও নৈতিক কর্তৃত্বের সাথে সামঞ্জস্যপূর্ণ। ক্যালডিয়ান নাম কম্পন ${report.hero.chaldeanName.fullName.formatted} একটি সামাজিক পরিবর্ধক হিসেবে কাজ করে, যা বৌদ্ধিক অবদানকে উচ্চ প্রাতিষ্ঠানিক মর্যাদা ও বিশ্বাসযোগ্যতা প্রদান করে।`,
      careerBlueprint: [
        `কৌশলগত সিদ্ধান্ত গ্রহণে মূলাঙ্ক ${report.hero.mulank.root}-এর প্রধান দক্ষতাকে কাজে লাগিয়ে ব্যবসায় বা কর্মক্ষেত্রে প্রাথমিক সুবিধা অর্জন করুন।`,
        `দীর্ঘমেয়াদী সম্পদ বৃদ্ধির জন্য ভাগ্যাঙ্ক ${report.hero.bhagyank.root} চক্রের সাথে মিল রেখে পুঁজি ও চুক্তিপত্র পরিচালনা করুন।`,
        `বাণিজ্যিক অংশীদারিত্বে অতিরিক্ত আমলাতান্ত্রিক পদ্ধতির বদলে উচ্চ-বিশ্বস্ততার স্বায়ত্তশাসনকে অগ্রাধিকার দিন।`,
      ],
      karmicOpportunities: [
        `মহাজাগতিক বর্ষ পরিবর্তনের সময় দীর্ঘমেয়াদী সাফল্য ত্বরান্বিত হয়; দ্রুত জল্পনা-কল্পনামূলক পরিবর্তনের চেয়ে ধৈর্যশীল বাস্তবায়নকে অগ্রাধিকার দিন।`,
        `অনুপস্থিত লো শু ঘরসমূহ নির্দেশ করে যেখানে সচেতন অভ্যাস ও নিয়মানুবর্তিতার মাধ্যমে ভারসাম্যতা বজায় রাখা প্রয়োজন।`,
        `স্বাক্ষর শৈলী: সুনাম ও নেতৃত্ব সুদৃঢ় রাখতে ১৫°–২৫° ঊর্ধ্বমুখী টান এবং অবিচ্ছিন্ন ভিত্তিচিহ্ন বজায় রাখুন।`,
      ],
      remedialPractices: [
        `গুরুত্বপূর্ণ ব্যবসায়িক আলোচনায় শুভ রঙ হিসেবে সোনালী বা শুভ্র উপাদান ব্যবহার করুন।`,
        `প্রধান চুক্তি সম্পাদনের জন্য ব্যক্তিগত শুভ তারিখসমূহ (${report.actionPlan.favorableFactors.favorableDates.slice(0, 4).join(", ")}) নির্বাচন করুন।`,
        `মূলাঙ্ক ${report.hero.mulank.root}-এর প্রাণশক্তি ও অভ্যন্তরীণ ভারসাম্য রক্ষায় নিয়মিত ধ্যান ও সুশৃঙ্খল শারীরিক চর্চা বজায় রাখুন।`,
      ],
      generatedAt: new Date().toISOString(),
    };
  }

  // Hindi synthesized deep analysis
  if (locale === "hi") {
    return {
      executiveSummary: `${report.input.fullName} मूलांक ${report.hero.mulank.formatted} (${report.hero.mulank.planet.sanskrit} / चंद्र) और भाग्यांक ${report.hero.bhagyank.formatted} (${report.hero.bhagyank.planet.sanskrit} / बृहस्पति) के सार्वभौमिक सामंजस्य से संचालित हैं। यह प्रोफ़ाइल ऐसे व्यक्तित्व का प्रतीक है जिसका प्राथमिक स्वभाव सहानुभूति, संवेदनशीलता और अंतर्दृष्टि से निर्देशित है, जबकि जीवन का अंतिम उद्देश्य ज्ञान, विस्तार और नैतिक मार्गदर्शन से परिपूर्ण है। इनका कैल्डियन नामांक कंपन ${report.hero.chaldeanName.fullName.formatted} एक सामाजिक प्रवर्धक के रूप में कार्य करता है, जिससे इनके बौद्धिक योगदान को उच्च संस्थागत विश्वसनीयता प्राप्त होती है।`,
      careerBlueprint: [
        `रणनीतिक निर्णय लेने में मूलांक ${report.hero.mulank.root} की स्वाभाविक क्षमता का लाभ उठाकर शुरुआती बढ़त सुनिश्चित करें।`,
        `दीर्घकालिक संपत्ति वृद्धि के लिए भाग्यांक ${report.hero.bhagyank.root} चक्रों के अनुसार पूंजी और समझौतों की संरचना करें।`,
        `व्यावसायिक साझेदारी में अत्यधिक औपचारिक प्रक्रियाओं की तुलना में उच्च-विश्वास स्वायत्तता को प्राथमिकता दें।`,
      ],
      karmicOpportunities: [
        `सार्वभौमिक वर्ष परिवर्तन के दौरान दीर्घकालिक प्रगति आरंभ होती है; त्वरित सट्टा प्रवृत्तियों की तुलना में धैर्यवान क्रियान्वयन को प्राथमिकता दें।`,
        `अनुपस्थित लो शू क्षेत्र यह संकेत देते हैं कि नियमित आदतों के माध्यम से संतुलन स्थापित करना आवश्यक है।`,
        `हस्ताक्षर संरेखण: प्रतिष्ठा व सत्ता की रक्षा हेतु 15°–25° ऊर्ध्वगामी स्ट्रोक और अटूट आधार रेखा बनाए रखें।`,
      ],
      remedialPractices: [
        `महत्वपूर्ण त्रैमासिक वार्ताओं के दौरान अनुकूल रंग के रूप में सुनहरे या श्वेत वस्त्र व सहायक वस्तुओं का प्रयोग करें।`,
        `प्रमुख अनुबंधों व मील के पत्थरों को अपनी व्यक्तिगत अनुकूल तिथियों (${report.actionPlan.favorableFactors.favorableDates.slice(0, 4).join(", ")}) पर निर्धारित करें।`,
        `मूलांक ${report.hero.mulank.root} के प्राण संतुलन के लिए नियमित ध्यान और व्यवस्थित दिनचर्या का पालन करें।`,
      ],
      generatedAt: new Date().toISOString(),
    };
  }

  // English high-fidelity synthesized deep analysis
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