import type { SupportedLocale } from "@divitech/data";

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
  overallScore: number,
  locale: SupportedLocale = "en"
): DeepCompatibilityAnalysis {
  const nameA = personAName.trim() || (locale === "bn" ? "প্রথম ব্যক্তি" : locale === "hi" ? "प्रथम व्यक्ति" : "1st Person");
  const nameB = personBName.trim() || (locale === "bn" ? "দ্বিতীয় ব্যক্তি" : locale === "hi" ? "द्वितीय व्यक्ति" : "2nd Person");

  // Calculate digits in both birth dates for Lo Shu
  const digitsA = personADob.replace(/\D/g, "").split("").map(Number).filter((n) => n >= 1 && n <= 9);
  const digitsB = personBDob.replace(/\D/g, "").split("").map(Number).filter((n) => n >= 1 && n <= 9);
  const combinedSet = new Set([...digitsA, ...digitsB, mulankA, bhagyankA, mulankB, bhagyankB]);
  const missingCombined = [1, 2, 3, 4, 5, 6, 7, 8, 9].filter((n) => !combinedSet.has(n));

  const jointStrengths: string[] = [];
  if (locale === "bn") {
    if (combinedSet.has(4) && combinedSet.has(9) && combinedSet.has(2)) jointStrengths.push("মানসিক একাগ্রতা (৪-৯-২): আপনারা একই মানসিক তরঙ্গে চিন্তা করেন এবং যৌথভাবে বিজ্ঞ সিদ্ধান্ত নেন।");
    if (combinedSet.has(3) && combinedSet.has(5) && combinedSet.has(7)) jointStrengths.push("আবেগিক মেলবন্ধন (৩-৫-৭): গভীর সহানুভূতি, অকৃত্রিম বন্ধুত্ব এবং শান্তিপূর্ণ বোঝাপড়া।");
    if (combinedSet.has(8) && combinedSet.has(1) && combinedSet.has(6)) jointStrengths.push("বাস্তবমুখী ও আর্থিক সাফল্য (৮-১-৬): অর্থ সঞ্চয়, সুন্দর গৃহনির্মাণ এবং সচ্ছল জীবনযাপনের অসাধারণ সামর্থ্য।");
    if (combinedSet.has(2) && combinedSet.has(5) && combinedSet.has(8)) jointStrengths.push("ধৈর্য ও স্থিতিশীলতা (২-৫-৮): নির্ভরযোগ্যতা, ধৈর্য এবং দীর্ঘমেয়াদী পারিবারিক সমৃদ্ধি।");
    if (jointStrengths.length === 0) jointStrengths.push("ভারসাম্যপূর্ণ সম্পর্ক: আপনারা স্বভাবগতভাবেই একে অপরের সীমাবদ্ধতা পূরণ করেন।");
  } else if (locale === "hi") {
    if (combinedSet.has(4) && combinedSet.has(9) && combinedSet.has(2)) jointStrengths.push("मानसिक सामंजस्य (4-9-2): आप दोनों एक ही बौद्धिक स्तर पर सोचते हैं और मिलकर समझदारी भरे निर्णय लेते हैं।");
    if (combinedSet.has(3) && combinedSet.has(5) && combinedSet.has(7)) jointStrengths.push("भावनात्मक जुड़ाव (3-5-7): गहरा आत्मीय भाव, सच्ची मित्रता और शांतिपूर्ण समझदारी।");
    if (combinedSet.has(8) && combinedSet.has(1) && combinedSet.has(6)) jointStrengths.push("व्यावहारिक एवं वित्तीय स्थिरता (8-1-6): धन संचय, सुंदर गृहस्थी और समृद्ध जीवन जीने की क्षमता।");
    if (combinedSet.has(2) && combinedSet.has(5) && combinedSet.has(8)) jointStrengths.push("धैर्य एवं स्थायित्व (2-5-8): विश्वसनीयता, सहनशीलता और दीर्घकालिक पारिवारिक सुरक्षा।");
    if (jointStrengths.length === 0) jointStrengths.push("संतुलित संबंध: आप स्वाभाविक रूप से एक-दूसरे की कमियों को पूरा करते हैं।");
  } else {
    if (combinedSet.has(4) && combinedSet.has(9) && combinedSet.has(2)) jointStrengths.push("Mental Harmony (4-9-2): You think on the same wavelength and make smart life decisions together.");
    if (combinedSet.has(3) && combinedSet.has(5) && combinedSet.has(7)) jointStrengths.push("Emotional Bond (3-5-7): High empathy, deep friendship, and peaceful understanding.");
    if (combinedSet.has(8) && combinedSet.has(1) && combinedSet.has(6)) jointStrengths.push("Practical & Financial (8-1-6): Strong ability to save money, build a good home, and live comfortably.");
    if (combinedSet.has(2) && combinedSet.has(5) && combinedSet.has(8)) jointStrengths.push("Grounding & Stability (2-5-8): Dependable, patient, and good with long-term family investments.");
    if (jointStrengths.length === 0) jointStrengths.push("Balanced Relationship: You naturally balance each other's strengths and weaknesses.");
  }

  const currentYear = 2027;
  const weddingYears = [currentYear + 1, currentYear + 2, currentYear + 4];

  if (locale === "bn") {
    const quality = overallScore >= 80 ? "অত্যন্ত দৃঢ় ও স্বাভাবিক" : overallScore >= 65 ? "উষ্ণ ও ভারসাম্যপূর্ণ" : "পারস্পরিক সমঝোতার মাধ্যমে সুন্দর";
    return {
      takeaway: `আপনাদের সম্পর্ক সামঞ্জস্য স্কোর ${overallScore}/১০০, যার অর্থ এই জুটি ${quality}। ${nameA} এবং ${nameB}-এর মধ্যে প্রশংসনীয় পরিপূরক শক্তি রয়েছে: যেখানে একজন এগিয়ে চলেন, অন্যজন পাশে থেকে শক্তি যোগান, যা একটি নিরাপদ, ভালোবাসাপূর্ণ ও সমৃদ্ধ জীবনের ভিত্তি তৈরি করে।`,
      compatibilityDynamic: `দৈনন্দিন জীবনে, ${nameA} সুস্পষ্ট পরিকল্পনা ও উদ্দীপনা আনেন, আর ${nameB} উষ্ণতা, যত্ন ও বাস্তবসম্মত ভারসাম্য প্রদান করেন। যেকোনো বড় পারিবারিক সিদ্ধান্ত শান্তভাবে আলোচনা করলে ভুল বোঝাবুঝি দূর হয়।`,
      whyChartsAndSurnamesComplement: `আপনাদের জন্মসংখ্যা ও নামের কম্পন পরস্পরকে সুদৃঢ় সমর্থন যোগায়। যখন ${nameA} মানসিক চাপে থাকেন, তখন ${nameB}-এর শান্ত ভাব পরিস্থিতি সামলে নেয়। একইভাবে, যখন ${nameB}-এর প্রেরণা প্রয়োজন হয়, তখন ${nameA} আত্মবিশ্বাস ও উৎসাহ জোগান।`,
      remedies: [
        "শোবার ঘরের উত্তর-পূর্ব কোণে একটি ছোট রূপার পাত্র বা প্রাকৃতিক স্ফটিক রাখুন, যা ঘরে শান্তি ও মধুর নিদ্রা নিশ্চিত করে।",
        "শুভ পারিবারিক অনুষ্ঠান ও গুরুত্বপূর্ণ আলোচনার দিন হালকা নীল, ক্রিম, হালকা সবুজ বা শুভ্র বস্ত্র পরিধান করুন।",
        "বৃহস্পতিবার বা শুক্রবার যৌথভাবে অসহায় প্রাণী বা পাখিদের খাদ্য দান করুন, যা দাম্পত্যে ঈশ্বরীয় কল্যাণ বয়ে আনে।",
        "আর্থিক সঞ্চয় ও পারিবারিক সম্পত্তি সংক্রান্ত সিদ্ধান্ত একে অপরের সাথে খোলামেলা লিখে আলোচনা করুন।"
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
          "অগ্রহায়ণ (নভেম্বর - ডিসেম্বর): পারিবারিক শান্তি ও দীর্ঘস্থায়ী সমৃদ্ধি বয়ে আনে",
          "মাঘ (জানুয়ারি - ফেব্রুয়ারি): গুরুজনদের শুভাশীর্বাদ ও সুস্বাস্থ্যের জন্য অতীব প্রশস্ত",
          "ফাল্গুন (ফেব্রুয়ারি - মার্চ): আনন্দ, প্রেম ও অটুট আন্তরিকতার প্রতীক",
          "বৈশাখ (এপ্রিল - মে): শুভ নবসূচনা ও যুগল জীবনের সফল অগ্রযাত্রার জন্য উত্তম"
        ],
        auspiciousDates: [2, 6, 11, 15, 20, 24, 29],
        panjikaNotes: "বিশুদ্ধ পঞ্জিকার বিধানমতে, বিবাহের তিথি হিসেবে শুক্লপক্ষের দ্বিতীয়া, পঞ্চমী, সপ্তমী বা দশমী বেছে নিন এবং মলমাস বা অশুভ কাল পরিহার করুন।"
      },
      positives: [
        "একে অপরের মতামত ও ব্যক্তিগত ভাবনার প্রতি স্বাভাবিক শ্রদ্ধা ও আন্তরিক টান",
        "উভয়ের সম্মিলিত সংখ্যায় জীবনগঠনের সকল ভিত্তি পূর্ণ: আবেগিক সান্নিধ্য, প্রাজ্ঞ পরিকল্পনা ও আর্থিক স্থায়িত্ব",
        "পারিবারিক মূল্যবোধ ও সুন্দর গৃহকোণ গড়ে তোলার প্রতি গভীর দায়বদ্ধতা",
        "যৌথ আলোচনা করে বিনিয়োগ করলে সুনিশ্চিত আর্থিক উন্নতি"
      ],
      negatives: [
        "উভয়েই আবেগঘন মুহূর্তে কিছুটা একগুঁয়ে হতে পারেন—তর্ক এড়াতে কিছুটা সময় নিয়ে শান্তভাবে কথা বলুন",
        "ক্ষুদ্র অসন্তোষ মনে জমিয়ে রাখবেন না; সময়মতো বিনম্রভাবে প্রকাশ করলে ভুল বোঝাবুঝি এড়ানো যায়",
        "কাজের ব্যস্ততার মধ্যেও প্রতিদিন কিছু সময় নিভৃতে মন খুলে কথা বলার অভ্যাস রাখুন"
      ]
    };
  }

  if (locale === "hi") {
    const quality = overallScore >= 80 ? "अत्यंत श्रेष्ठ एवं स्वाभाविक" : overallScore >= 65 ? "उत्साहवर्धक एवं संतुलित" : "परस्पर समझदारी से बहुत उत्तम";
    return {
      takeaway: `आपका संबंध अनुकूलता स्कोर ${overallScore}/100 है, जिसका अर्थ है कि यह गठबंधन ${quality} है। ${nameA} और ${nameB} एक-दूसरे के पूरक हैं: एक का दूरदर्शी दृष्टिकोण और दूसरे का आत्मीय सहयोग मिलकर एक सुरक्षित, प्रेममय और समृद्ध दांपत्य का निर्माण करते हैं।`,
      compatibilityDynamic: `दैनिक जीवन में ${nameA} स्पष्टता, प्रेरणा और योजना का संचार करते हैं, जबकि ${nameB} आत्मीयता, देखभाल और व्यावहारिक संतुलन बनाए रखते हैं। बड़े पारिवारिक निर्णयों में शांत संवाद से सदैव मधुरता बनी रहेगी।`,
      whyChartsAndSurnamesComplement: `आप दोनों के मूलांक, भाग्यांक और नाम के अक्षर परस्पर गहरा तालमेल रखते हैं। जब ${nameA} तनाव में होते हैं, तो ${nameB} शांति और संबल प्रदान करते हैं। इसी तरह, जब ${nameB} को प्रोत्साहन की आवश्यकता होती है, तो ${nameA} सकारात्मक आत्मविश्वास जगाते हैं।`,
      remedies: [
        "शयनकक्ष के ईशान कोण (उत्तर-पूर्व) में चांदी की छोटी कटोरी अथवा प्राकृतिक स्फटिक रखें, जो मधुर वातावरण बनाए रखे।",
        "शुभ अवसरों और विशेष चर्चाओं के समय हल्का नीला, क्रीम, हल्का हरा अथवा श्वेत वस्त्र धारण करें।",
        "गुरुवार या शुक्रवार को साथ मिलकर पक्षियों या असहायों को अन्न दान करें, जिससे घर में सौभाग्य बढ़ता है।",
        "वित्तीय निवेश और पारिवारिक योजनाओं को हमेशा साथ बैठकर पारदर्शी रूप से तय करें।"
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
          "मार्गशीर्ष/अग्रहायण (नवंबर - दिसंबर): पारिवारिक शांति और अक्षय समृद्धि प्रदान करता है",
          "माघ (जनवरी - फरवरी): कुलदेवता व बड़ों के आशीर्वाद और आरोग्य के लिए सर्वोत्तम",
          "फाल्गुन (फरवरी - मार्च): आनंद, अटूट प्रेम और परस्पर मधुरता का सूचक",
          "वैशाख (अप्रैल - मई): नवजीवन के शुभारंभ और निरंतर उन्नति हेतु अत्यंत शुभ"
        ],
        auspiciousDates: [2, 6, 11, 15, 20, 24, 29],
        panjikaNotes: "पारंपरिक वैदिक पंचांग के अनुसार, विवाह हेतु शुक्ल पक्ष की शुभ तिथियों (द्वितीया, पंचमी, सप्तमी, दशमी) का चयन करें और मलमास की कालावधि से बचें।"
      },
      positives: [
        "एक-दूसरे के विचारों और व्यक्तिगत गरिमा के प्रति स्वाभाविक सम्मान और आत्मीयता",
        "दोनों के अंकों के मिलन से भावनात्मक आत्मीयता, बुद्धिमता और वित्तीय स्थिरता का पूर्ण सामंजस्य",
        "परिवार, माता-पिता और सुखी गृहस्थी के प्रति गहरी निष्ठा",
        "मिलकर सोच-समझकर निवेश करने पर निरंतर आर्थिक समृद्धि"
      ],
      negatives: [
        "भावुक पलों में कभी-कभी हठ की प्रवृत्ति आ सकती है—वाद-विवाद से बचने के लिए कुछ क्षण शांत रहें",
        "छोटी-छोटी बातों को मन में न दबाएं; समय पर सहजता से बातचीत कर समाधान निकालें",
        "व्यस्तता के बीच भी प्रतिदिन एक-दूसरे के साथ गुणवत्तापूर्ण समय अवश्य बिताएं"
      ]
    };
  }

  // Plain-language interpretation for English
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
