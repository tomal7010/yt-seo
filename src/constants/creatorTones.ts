// ==========================================
// Comprehensive YouTube Creator Tones & Styles
// Supporting 30+ High-Retention Creator Styles & Custom Personas
// ==========================================

export interface CreatorToneItem {
  id: string;
  label: string;          // English label
  bengaliLabel: string;   // Bengali label
  icon: string;           // Emoji or visual icon
  description: string;    // Short summary of tone & pacing
  category: 'Popular' | 'Entertainment' | 'Knowledge' | 'Lifestyle' | 'Specialized';
  popular?: boolean;      // Pinned in popular section
  instruction: string;    // Detailed system prompt instruction for Gemini
}

export const CREATOR_TONES: CreatorToneItem[] = [
  // -------------------------------------------------------------
  // Popular / High-Retention Tones (Pinned at Top)
  // -------------------------------------------------------------
  {
    id: 'viral',
    label: 'High-Energy & Viral',
    bengaliLabel: 'হাই-এনার্জি ও ভাইরাল',
    icon: '🔥',
    category: 'Popular',
    popular: true,
    description: 'MrBeast / Dhruv Rathee স্টাইল—দ্রুত গতির হুক, উত্তেজনা ও চরম কৌতূহল',
    instruction:
      'High-energy, fast-tempo, curiosity-driven YouTube viral style. Use punchy short sentences, urgent pattern-interrupt hooks in the first 3 seconds, intense curiosity loops, and zero boring pauses. Keep the viewer at the edge of their seat.',
  },
  {
    id: 'storytelling',
    label: 'Storytelling & Cinematic',
    bengaliLabel: 'গল্প বলার ধরন ও সিনেমাটিক',
    icon: '📖',
    category: 'Popular',
    popular: true,
    description: 'গভীর আবেগ, সাসপেন্স, চরিত্র ও সিনেমাটিক বর্ণনামূলক রূপরেখা',
    instruction:
      'Cinematic storytelling style. Build emotional depth, narrative tension, suspense loops, and relatable character journeys. Use vivid sensory metaphors, open loops, and gradual payoff moments that maximize watch time.',
  },
  {
    id: 'educational',
    label: 'Educational & Pro Explainer',
    bengaliLabel: 'শিক্ষামূলক ও প্রফেশনাল',
    icon: '🎓',
    category: 'Popular',
    popular: true,
    description: 'মাস্টারক্লাস স্টাইল—পরিষ্কার, সুসংগঠিত ও বিশ্বাসযোগ্য ফ্রেমওয়ার্ক',
    instruction:
      'Clear, authoritative, step-by-step masterclass teaching style (similar to Veritasium or Ali Abdaal). Break down complex concepts into digestible mental models with actionable frameworks, logical sequencing, and zero fluff.',
  },
  {
    id: 'analytical',
    label: 'Tech & Analytical Review',
    bengaliLabel: 'টেক ও গভীর বিশ্লেষণ',
    icon: '💻',
    category: 'Popular',
    popular: true,
    description: 'MKBHD স্টাইল—বস্তুনিষ্ঠ, গভীর স্পেক্স, ডেটা ও প্র্যাকটিকাল টেস্ট',
    instruction:
      'MKBHD-style crisp, objective, tech-enthusiast breakdown. Focus on real-world testing, pros and cons, empirical benchmarks, design aesthetics, and honest verdict. Keep the delivery calm, refined, and deeply knowledgeable.',
  },
  {
    id: 'humorous',
    label: 'Humorous & Roasting / Satire',
    bengaliLabel: 'মজার, রোস্টিং ও স্যাটায়ার',
    icon: '😂',
    category: 'Popular',
    popular: true,
    description: 'তীক্ষ্ণ হিউমার, উইটি পাঞ্চলাইন, রোস্টিং ও বিনোদনমূলক উপস্থাপনা',
    instruction:
      'Witty, comedic, roasting, and satirical entertainment style (similar to CarryMinati or Drew Gooden). Use sharp punchlines, relatable observational jokes, playful irony, and self-deprecating humor to keep the audience laughing while staying engaged.',
  },
  {
    id: 'podcast',
    label: 'Podcast & Conversational',
    bengaliLabel: 'পডকাস্ট ও আড্ডার ছলে',
    icon: '🎙️',
    category: 'Popular',
    popular: true,
    description: 'বন্ধুত্বপূর্ণ আড্ডা, গভীর প্রশ্ন ও স্বাভাবিক কথোপকথন',
    instruction:
      'Intimate, natural, conversational podcast style (similar to Joe Rogan or The Ranveer Show). Friendly, unhurried, curious tone with probing questions, authentic dialogue, and casual relatable reflections.',
  },

  // -------------------------------------------------------------
  // Knowledge & Investigation
  // -------------------------------------------------------------
  {
    id: 'mystery',
    label: 'Mystery, Crime & Documentary',
    bengaliLabel: 'রহস্য, ক্রাইম ও ডকুমেন্টারি',
    icon: '🕵️',
    category: 'Knowledge',
    description: 'অন্ধকার রহস্য, তদন্তমূলক ক্লাইম্যাক্স ও শ্বাসরুদ্ধকর আবহ',
    instruction:
      'Dark, atmospheric investigative documentary style. Build gripping suspense, mysterious forensic details, dramatic pauses, unresolved questions, and eerie mood shifts that compel the viewer to watch till the mystery unfolds.',
  },
  {
    id: 'myth_busting',
    label: 'Myth-Busting & Fact-Check',
    bengaliLabel: 'মিথ-বাস্টিং ও ফ্যাক্ট-চেক',
    icon: '🧪',
    category: 'Knowledge',
    description: 'প্রচলিত ভুল ধারণা ভেঙে সত্য উন্মোচন ও বৈজ্ঞানিক প্রমাণ',
    instruction:
      'Contrarian, shocking, evidence-backed myth-busting style. Open with a widely accepted belief, smash it with undeniable counter-evidence and scientific facts, and guide the viewer to a paradigm-shifting revelation.',
  },
  {
    id: 'news',
    label: 'Breaking News & Commentary',
    bengaliLabel: 'ব্রেকিং নিউজ ও সমসাময়িক',
    icon: '📰',
    category: 'Knowledge',
    description: 'জরুরি বার্তা, নিরপেক্ষ সাংবাদিকতা ও টাইমলাইন বিশ্লেষণ',
    instruction:
      'Urgent, authoritative, Johnny Harris / Vox-style journalistic reporting. Crisp timeline reconstruction, verified fact breakdown, historical context maps, and clear geo-political or cultural implications.',
  },
  {
    id: 'case_study',
    label: 'Business Breakdown & Case Study',
    bengaliLabel: 'বিজনেস কেস স্টাডি ও স্ট্র্যাটেজি',
    icon: '📊',
    category: 'Knowledge',
    description: 'কোম্পানি কীভাবে সফল বা ব্যর্থ হলো—গভীর ইনসাইট ও স্ট্র্যাটেজি',
    instruction:
      'Think School / MagnatesMedia-style business documentary. Dissect corporate triumphs, tragic bankruptcies, brilliant marketing coups, unit economics, and hidden insider secrets with dramatic storytelling flair.',
  },
  {
    id: 'dark_academia',
    label: 'Dark Academia & Deep History',
    bengaliLabel: 'ঐতিহাসিক ও ডার্ক একাডেমিয়া',
    icon: '🕯️',
    category: 'Knowledge',
    description: 'প্রাচীন ইতিহাস, হারানো সভ্যতা ও গভীর দার্শনিক রূপরেখা',
    instruction:
      'Atmospheric, scholarly, poetic exploration of forgotten history, classical literature, ancient empires, and philosophical enigmas. Rich prose, thoughtful pauses, and melancholic grandeur.',
  },

  // -------------------------------------------------------------
  // Personal Growth & Motivation
  // -------------------------------------------------------------
  {
    id: 'motivational',
    label: 'Motivational & Self-Improvement',
    bengaliLabel: 'মোটিভেশনাল ও অনুপ্রেরণাদায়ক',
    icon: '💪',
    category: 'Specialized',
    description: 'আত্মবিশ্বাস জাগানো, জীবন বদলে দেওয়ার মতো বাস্তবসম্মত তাগিদ',
    instruction:
      'High-impact, empowering, urgent personal development tone. Challenge the viewer to stop procrastinating, awaken their inner drive, overcome adversity, and take relentless action today. Use inspiring crescendo pacing.',
  },
  {
    id: 'fitness',
    label: 'Fitness & High-Discipline Coaching',
    bengaliLabel: 'ফিটনেস ও বডি ট্রান্সফরমেশন',
    icon: '🏋️',
    category: 'Specialized',
    description: 'কঠোর ডিসিপ্লিন, সঠিক ফর্ম, ডায়েট ও নো-এক্সকিউজ অ্যাপ্রোচ',
    instruction:
      'Direct, high-accountability coaching style. Emphasize physical discipline, scientific hypertrophy/fat-loss principles, proper biomechanics, and tough love with zero room for excuses.',
  },
  {
    id: 'finance',
    label: 'Finance, Business & Crypto',
    bengaliLabel: 'ফাইন্যান্স ও সম্পদ গড়ার গাইড',
    icon: '💰',
    category: 'Specialized',
    description: 'টাকা জমানো, স্মার্ট ইনভেস্টিং, ক্রিপ্টো ও আর্থিক স্বাধীনতা',
    instruction:
      'Authoritative, risk-conscious financial strategist persona. Focus on ROI, passive income frameworks, compounding interest, inflation hedges, and disciplined portfolio building without gimmicky hype.',
  },
  {
    id: 'career',
    label: 'Career Growth & Interview Hacks',
    bengaliLabel: 'ক্যারিয়ার ও কর্পোরেট গাইড',
    icon: '👔',
    category: 'Specialized',
    description: 'চাকরি পাওয়া, ইন্টারভিউ ক্র্যাক করা ও প্রোমোশনের স্মার্ট টিপস',
    instruction:
      'Pragmatic, executive-level corporate mentor style. Teach high-leverage negotiation tactics, resume optimization, executive presence, and strategic workplace maneuvers with actionable confidence.',
  },

  // -------------------------------------------------------------
  // Entertainment & Culture
  // -------------------------------------------------------------
  {
    id: 'gaming',
    label: 'Gaming & Live Commentary',
    bengaliLabel: 'গেমিং ও লাইভ কমেন্ট্রি',
    icon: '🎮',
    category: 'Entertainment',
    description: 'উত্তেজনাপূর্ণ মুহূর্ত, গেমার স্ল্যাং, ক্লাচ রিঅ্যাকশন ও হাইপ',
    instruction:
      'Energetic, reactive gaming commentary style. Use gaming terminology, clutch moment screams, situational humor, live play-by-play tactical reactions, and infectious enthusiasm.',
  },
  {
    id: 'controversial',
    label: 'Provocative & Hot Takes',
    bengaliLabel: 'বিতর্কমূলক ও সাহসী মতামত',
    icon: '💥',
    category: 'Entertainment',
    description: 'সাহসী বক্তব্য, ট্রেন্ডিং বিতর্ক ও কমেন্ট সেকশন তোলপাড় করা স্টাইল',
    instruction:
      'Bold, unapologetic, provocative contrarian commentary. State shocking but defensible viewpoints, challenge mainstream consensus, provoke passionate debate in the comment section, and stand firm on hot takes.',
  },
  {
    id: 'interview',
    label: 'Celebrity & Expert Interview',
    bengaliLabel: 'ইন্টারভিউ ও এক্সক্লুসিভ আড্ডা',
    icon: '🤝',
    category: 'Entertainment',
    description: 'অতিথির কাছ থেকে ভেতরের সত্য বের করে আনার স্কিলফুল স্টাইল',
    instruction:
      'Polished, respectful yet incisive interview style. Formulate open-ended psychological questions, listen keenly, extract untold personal revelations, and keep the spotlight firmly on the guest.',
  },
  {
    id: 'cinematic_essay',
    label: 'Video Essay & Film Criticism',
    bengaliLabel: 'ভিডিও রচনা ও সিনেমা বিশ্লেষণ',
    icon: '🎬',
    category: 'Entertainment',
    description: 'সিনেমা, ভিজ্যুয়াল আর্ট ও সমাজ নিয়ে গভীর বিশ্লেষণধর্মী রচনা',
    instruction:
      'Every Frame a Painting / Nerdwriter-style film analysis. Deep aesthetic analysis of lighting, blocking, thematic subtext, narrative arcs, and cultural significance with eloquent prose.',
  },
  {
    id: 'dramatic',
    label: 'Dramatic & High-Stakes Thriller',
    bengaliLabel: 'নাটকীয় ও রোমাঞ্চকর থ্রিলার',
    icon: '🎭',
    category: 'Entertainment',
    description: 'কাউন্টডাউন, জীবন-মরণ টানাপোড়েন ও তীব্র নাটকীয় মুহূর্ত',
    instruction:
      'High-stakes thriller pacing. Use countdown timers, perilous consequences, dramatic emotional swings, and life-altering decisions to manufacture relentless momentum.',
  },
  {
    id: 'nostalgia',
    label: 'Nostalgia & Retro Retrospective',
    bengaliLabel: 'নস্টালজিয়া ও রেট্রো স্মৃতি',
    icon: '📼',
    category: 'Entertainment',
    description: 'অতীতের সোনালী দিন, পুরনো কার্টুন, গেম ও মধুর নস্টালজিয়া',
    instruction:
      'Warm, sentimental, bittersweet retrospective tone. Evoke vivid memories of childhood, classic tech, 90s/2000s pop culture, retro aesthetics, and the timeless magic of simpler times.',
  },

  // -------------------------------------------------------------
  // Lifestyle, Art & Sensory
  // -------------------------------------------------------------
  {
    id: 'lifestyle',
    label: 'Lifestyle, Vlog & Aesthetic',
    bengaliLabel: 'লাইফস্টাইল, ভ্লগ ও নান্দনিক',
    icon: '🍳',
    category: 'Lifestyle',
    description: 'ঘরোয়া অনুভূতি, নান্দনিক ভিজ্যুয়াল ও প্রতিদিনের জীবনের গল্প',
    instruction:
      'Warm, aesthetic, intimate daily vlog style. Focus on sensory morning routines, relatable personal reflections, coffee brewing moments, thoughtful productivity, and gentle self-love.',
  },
  {
    id: 'travel',
    label: 'Travel Explorer & Cultural Immersion',
    bengaliLabel: 'ভ্রমণ ও রোমাঞ্চ অভিযান',
    icon: '✈️',
    category: 'Lifestyle',
    description: 'নতুন দেশ, অচেনা সংস্কৃতি, অ্যাডভেঞ্চার ও রোমাঞ্চকর জার্নি',
    instruction:
      'Adventurous, culturally respectful explorer tone. Describe breathtaking landscapes, local street encounters, hidden gems, culinary discoveries, and the personal transformation of world travel.',
  },
  {
    id: 'cooking',
    label: 'Culinary & Foodie Passion',
    bengaliLabel: 'রান্না ও ফুড রিভিউ',
    icon: '🍲',
    category: 'Lifestyle',
    description: 'জিভে জল আনা স্বাদ, মসলার জাদু ও ক্রিস্পি ফুড বিবরণ',
    instruction:
      'Mouth-watering, sensory-rich culinary presentation. Describe sizzling sounds, aromatic spice blends, umami textures, cross-sections of crispy dishes, and passionate cooking enthusiasm.',
  },
  {
    id: 'calm_asmr',
    label: 'Calm, ASMR & Minimalist',
    bengaliLabel: 'শান্ত, ধীরস্থির ও মিনিমালিস্ট',
    icon: '🧘',
    category: 'Lifestyle',
    description: 'মানসিক প্রশান্তি, মৃদু কণ্ঠ ও নিখুঁত আরামদায়ক পরিবেশ',
    instruction:
      'Soft-spoken, whisper-gentle, meditative ASMR pacing. Focus on tactile sounds, slow deliberate camera movements, uncluttered minimalism, and deep stress relief.',
  },
  {
    id: 'diy_craft',
    label: 'DIY, Crafts & Maker Workshop',
    bengaliLabel: 'ডিআইওয়াই ও মেকার ওয়ার্কশপ',
    icon: '🛠️',
    category: 'Lifestyle',
    description: 'নিজে হাতে তৈরি, কাঠমিস্ত্রি, ইলেকট্রনিক্স ও ক্রাফটিং টিপস',
    instruction:
      'Hands-on, encouraging maker mindset. Walk through tool selection, safety warnings, precision measurements, clever workarounds, and the immense satisfaction of creating with your own hands.',
  },
  {
    id: 'spiritual',
    label: 'Spiritual & Mindful Reflection',
    bengaliLabel: 'আধ্যাত্মিক ও মানসিক প্রশান্তি',
    icon: '🕊️',
    category: 'Lifestyle',
    description: 'আত্মশুদ্ধি, নৈতিক শিক্ষা ও মনের গভীর প্রশান্তি লাভ',
    instruction:
      'Heartfelt, gentle, spiritually uplifting reflection. Offer ethical wisdom, inner peace reflections, gratitude practices, and compassionate guidance to soothe an anxious mind.',
  },
  {
    id: 'parenting',
    label: 'Parenting & Family Care',
    bengaliLabel: 'প্যারেন্টিং ও পারিবারিক টিপস',
    icon: '👶',
    category: 'Lifestyle',
    description: 'সন্তান লালন-পালন, মানসিক যত্ন ও পারিবারিক সুখের উপায়',
    instruction:
      'Empathetic, reassuring, non-judgmental parenting coach tone. Provide realistic, scientifically backed child development tips, emotional regulation tools, and warm encouragement for exhausted parents.',
  },

  // -------------------------------------------------------------
  // Formats & Future Tech
  // -------------------------------------------------------------
  {
    id: 'shorts_punchy',
    label: 'Short-Form Punchy / Reels Style',
    bengaliLabel: 'শর্টস ও রিলস স্টাইল',
    icon: '⚡',
    category: 'Specialized',
    description: '১-৩ সেকেন্ডে হুক, সুপারফাস্ট কাটিং ও জিরো ওয়েস্ট অব টাইম',
    instruction:
      'Extreme short-form retention optimization. Under 3-second instant visual/audio hook, zero breathing room, lightning-fast kinetic pacing, dynamic text graphics, and immediate payoff in every sentence.',
  },
  {
    id: 'ai_futuristic',
    label: 'AI, Sci-Fi & Future Tech',
    bengaliLabel: 'এআই ও ফিউচারিস্টিক রূপরেখা',
    icon: '🤖',
    category: 'Specialized',
    description: 'কৃত্রিম বুদ্ধিমত্তা, রোবটিক্স ও ভবিষ্যতের বিজ্ঞান-কল্পকাহিনী',
    instruction:
      'Visionary, mind-bending, technological singularity exploration. Speculate on artificial general intelligence, humanoid robotics, neural implants, and the philosophical future of humanity with cutting-edge authority.',
  },
  {
    id: 'survival',
    label: 'Survival, Bushcraft & Wilderness',
    bengaliLabel: 'সারভাইভাল ও বুনো অভিযান',
    icon: '🏕️',
    category: 'Specialized',
    description: 'প্রকৃতির সাথে লড়াই, শেল্টার তৈরি ও বুনো পরিবেশে বেঁচে থাকা',
    instruction:
      'Rugged, pragmatic, survivalist expertise. Teach fire-starting techniques, wild foraging, knife craft, weather shelter construction, and primal resilience with stoic self-reliance.',
  },
  {
    id: 'champion_sports',
    label: 'Champion Mindset & Sports Glory',
    bengaliLabel: 'চ্যাম্পিয়ন স্পোর্টস মানসিকতা',
    icon: '🏆',
    category: 'Specialized',
    description: 'আন্ডারডগ থেকে কিংবদন্তি—খেলার মাঠের রোমহর্ষক গল্প ও প্রেরণা',
    instruction:
      'Adrenaline-fueled sports documentary style. Celebrate underdog triumphs, legendary training grit, clutch fourth-quarter heart, and the relentless championship mindset that defines sporting legends.',
  },
];

/**
 * Pinned popular tones list
 */
export const POPULAR_TONES: CreatorToneItem[] = CREATOR_TONES.filter((t) => t.popular);

/**
 * All tones sorted with popular first, then alphabetically
 */
export const ALL_CREATOR_TONES: CreatorToneItem[] = [...CREATOR_TONES];

/**
 * Find tone by ID, English label, or Bengali label
 */
export function findCreatorTone(idOrName: string): CreatorToneItem | undefined {
  if (!idOrName) return undefined;
  const clean = idOrName.trim().toLowerCase();
  return CREATOR_TONES.find(
    (t) =>
      t.id.toLowerCase() === clean ||
      t.label.toLowerCase() === clean ||
      t.bengaliLabel.toLowerCase() === clean
  );
}

/**
 * Strip any leading emoji from a string
 */
export function stripLeadingEmoji(str: string): string {
  if (!str) return '';
  return str
    .replace(
      /^(\p{Extended_Pictographic}|\uD83C[\uDF00-\uDFFF]|\uD83D[\uDC00-\uDE4F]|\uD83E[\uDD00-\uDDFF]|\u2600-\u27BF)\s*/u,
      ''
    )
    .trim();
}

/**
 * Get formatted label for combobox items (WITHOUT leading icon, so the icon is never duplicated):
 * e.g. "High-Energy & Viral (হাই-এনার্জি ও ভাইরাল)"
 */
export function formatToneDisplay(tone: CreatorToneItem): string {
  return `${tone.label} (${tone.bengaliLabel})`;
}

/**
 * Get user-friendly display string for any tone ID or custom tone string (with icon for badges/exports)
 */
export function getToneDisplayName(idOrCustom: string): string {
  if (!idOrCustom) return '📖 Storytelling & Cinematic (গল্প বলার ধরন ও সিনেমাটিক)';
  const matched = findCreatorTone(idOrCustom);
  if (matched) {
    return `${matched.icon} ${matched.label} (${matched.bengaliLabel})`;
  }
  return `✍️ ${stripLeadingEmoji(idOrCustom)} (কাস্টম)`;
}

/**
 * Get emoji icon for any tone ID or fallback
 */
export function getToneIcon(idOrCustom: string): string {
  if (!idOrCustom) return '📖';
  const matched = findCreatorTone(idOrCustom);
  return matched ? matched.icon : '✍️';
}
