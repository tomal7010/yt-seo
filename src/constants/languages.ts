// ==========================================
// Comprehensive Global Languages List
// Supporting 100+ World Languages & Dialects
// ==========================================

export interface WorldLanguage {
  code: string;
  name: string;          // Native script / language name
  englishName: string;   // English name
  flag: string;          // Country or regional flag emoji
  popular?: boolean;     // Highlight in popular section
}

/**
 * Full catalogue of 118+ global languages
 */
export const WORLD_LANGUAGES: WorldLanguage[] = [
  // -------------------------------------------------------------
  // Popular & Priority Languages (Pinned for Quick Access)
  // -------------------------------------------------------------
  { code: 'bn', name: 'বাংলা', englishName: 'Bengali', flag: '🇧🇩', popular: true },
  { code: 'en', name: 'English', englishName: 'English (US/UK)', flag: '🇺🇸', popular: true },
  { code: 'banglish', name: 'বাংলিশ (Mix)', englishName: 'Banglish (Bengali + English Mixed)', flag: '🇧🇩', popular: true },
  { code: 'hi', name: 'हिन्दी', englishName: 'Hindi', flag: '🇮🇳', popular: true },
  { code: 'ur', name: 'اردو', englishName: 'Urdu', flag: '🇵🇰', popular: true },
  { code: 'ar', name: 'العربية', englishName: 'Arabic', flag: '🇸🇦', popular: true },
  { code: 'es', name: 'Español', englishName: 'Spanish', flag: '🇪🇸', popular: true },
  { code: 'fr', name: 'Français', englishName: 'French', flag: '🇫🇷', popular: true },
  { code: 'de', name: 'Deutsch', englishName: 'German', flag: '🇩🇪', popular: true },
  { code: 'pt', name: 'Português', englishName: 'Portuguese (Portugal)', flag: '🇵🇹', popular: true },
  { code: 'pt-BR', name: 'Português do Brasil', englishName: 'Portuguese (Brazil)', flag: '🇧🇷', popular: true },
  { code: 'ru', name: 'Русский', englishName: 'Russian', flag: '🇷🇺', popular: true },
  { code: 'ja', name: '日本語', englishName: 'Japanese', flag: '🇯🇵', popular: true },
  { code: 'ko', name: '한국어', englishName: 'Korean', flag: '🇰🇷', popular: true },
  { code: 'zh-Hans', name: '中文 (简体)', englishName: 'Chinese (Simplified)', flag: '🇨🇳', popular: true },
  { code: 'zh-Hant', name: '中文 (繁體)', englishName: 'Chinese (Traditional)', flag: '🇹🇼', popular: true },
  { code: 'tr', name: 'Türkçe', englishName: 'Turkish', flag: '🇹🇷', popular: true },
  { code: 'id', name: 'Bahasa Indonesia', englishName: 'Indonesian', flag: '🇮🇩', popular: true },
  { code: 'ms', name: 'Bahasa Melayu', englishName: 'Malay', flag: '🇲🇾', popular: true },
  { code: 'it', name: 'Italiano', englishName: 'Italian', flag: '🇮🇹', popular: true },
  { code: 'nl', name: 'Nederlands', englishName: 'Dutch', flag: '🇳🇱', popular: true },
  { code: 'th', name: 'ไทย', englishName: 'Thai', flag: '🇹🇭', popular: true },
  { code: 'vi', name: 'Tiếng Việt', englishName: 'Vietnamese', flag: '🇻🇳', popular: true },
  { code: 'ta', name: 'தமிழ்', englishName: 'Tamil', flag: '🇮🇳', popular: true },
  { code: 'te', name: 'తెలుగు', englishName: 'Telugu', flag: '🇮🇳', popular: true },
  { code: 'mr', name: 'मराठी', englishName: 'Marathi', flag: '🇮🇳', popular: true },
  { code: 'pa', name: 'ਪੰਜਾਬੀ', englishName: 'Punjabi', flag: '🇮🇳', popular: true },

  // -------------------------------------------------------------
  // Additional Global & Regional Languages (Alphabetical)
  // -------------------------------------------------------------
  { code: 'af', name: 'Afrikaans', englishName: 'Afrikaans', flag: '🇿🇦' },
  { code: 'sq', name: 'Shqip', englishName: 'Albanian', flag: '🇦🇱' },
  { code: 'am', name: 'አማርኛ', englishName: 'Amharic', flag: '🇪🇹' },
  { code: 'hy', name: 'Հայերեն', englishName: 'Armenian', flag: '🇦🇲' },
  { code: 'as', name: 'অসমীয়া', englishName: 'Assamese', flag: '🇮🇳' },
  { code: 'az', name: 'Azərbaycan dili', englishName: 'Azerbaijani', flag: '🇦🇿' },
  { code: 'eu', name: 'Euskara', englishName: 'Basque', flag: '🇪🇸' },
  { code: 'be', name: 'Беларуская', englishName: 'Belarusian', flag: '🇧🇾' },
  { code: 'bho', name: 'भोजपुरी', englishName: 'Bhojpuri', flag: '🇮🇳' },
  { code: 'bs', name: 'Bosanski', englishName: 'Bosnian', flag: '🇧🇦' },
  { code: 'bg', name: 'Български', englishName: 'Bulgarian', flag: '🇧🇬' },
  { code: 'my', name: 'မြန်မာစာ', englishName: 'Burmese', flag: '🇲🇲' },
  { code: 'ca', name: 'Català', englishName: 'Catalan', flag: '🇪🇸' },
  { code: 'ceb', name: 'Cebuano', englishName: 'Cebuano', flag: '🇵🇭' },
  { code: 'hr', name: 'Hrvatski', englishName: 'Croatian', flag: '🇭🇷' },
  { code: 'cs', name: 'Čeština', englishName: 'Czech', flag: '🇨🇿' },
  { code: 'da', name: 'Dansk', englishName: 'Danish', flag: '🇩🇰' },
  { code: 'prs', name: 'دری', englishName: 'Dari', flag: '🇦🇫' },
  { code: 'dz', name: 'རྫོང་ཁ', englishName: 'Dzongkha', flag: '🇧🇹' },
  { code: 'et', name: 'Eesti', englishName: 'Estonian', flag: '🇪🇪' },
  { code: 'fil', name: 'Filipino', englishName: 'Filipino (Tagalog)', flag: '🇵🇭' },
  { code: 'fi', name: 'Suomi', englishName: 'Finnish', flag: '🇫🇮' },
  { code: 'gl', name: 'Galego', englishName: 'Galician', flag: '🇪🇸' },
  { code: 'ka', name: 'ქართული', englishName: 'Georgian', flag: '🇬🇪' },
  { code: 'el', name: 'Ελληνικά', englishName: 'Greek', flag: '🇬🇷' },
  { code: 'gu', name: 'ગુજરાતી', englishName: 'Gujarati', flag: '🇮🇳' },
  { code: 'ht', name: 'Kreyòl Ayisyen', englishName: 'Haitian Creole', flag: '🇭🇹' },
  { code: 'ha', name: 'Hausa', englishName: 'Hausa', flag: '🇳🇬' },
  { code: 'he', name: 'עברית', englishName: 'Hebrew', flag: '🇮🇱' },
  { code: 'hu', name: 'Magyar', englishName: 'Hungarian', flag: '🇭🇺' },
  { code: 'is', name: 'Íslenska', englishName: 'Icelandic', flag: '🇮🇸' },
  { code: 'ig', name: 'Igbo', englishName: 'Igbo', flag: '🇳🇬' },
  { code: 'ga', name: 'Gaeilge', englishName: 'Irish', flag: '🇮🇪' },
  { code: 'jv', name: 'Basa Jawa', englishName: 'Javanese', flag: '🇮🇩' },
  { code: 'kn', name: 'ಕನ್ನಡ', englishName: 'Kannada', flag: '🇮🇳' },
  { code: 'kk', name: 'Қазақ тілі', englishName: 'Kazakh', flag: '🇰🇿' },
  { code: 'km', name: 'ភាសាខ្មែរ', englishName: 'Khmer', flag: '🇰🇭' },
  { code: 'rw', name: 'Kinyarwanda', englishName: 'Kinyarwanda', flag: '🇷🇼' },
  { code: 'ku', name: 'کوردی', englishName: 'Kurdish', flag: '🇮🇶' },
  { code: 'ky', name: 'Кыргызча', englishName: 'Kyrgyz', flag: '🇰🇬' },
  { code: 'lo', name: 'ພາສາລາວ', englishName: 'Lao', flag: '🇱🇦' },
  { code: 'la', name: 'Latina', englishName: 'Latin', flag: '🇻🇦' },
  { code: 'lv', name: 'Latviešu', englishName: 'Latvian', flag: '🇱🇻' },
  { code: 'lt', name: 'Lietuvių', englishName: 'Lithuanian', flag: '🇱🇹' },
  { code: 'lb', name: 'Lëtzebuergesch', englishName: 'Luxembourgish', flag: '🇱🇺' },
  { code: 'mk', name: 'Македонски', englishName: 'Macedonian', flag: '🇲🇰' },
  { code: 'mg', name: 'Malagasy', englishName: 'Malagasy', flag: '🇲🇬' },
  { code: 'mai', name: 'मैथिली', englishName: 'Maithili', flag: '🇮🇳' },
  { code: 'ml', name: 'മലയാളം', englishName: 'Malayalam', flag: '🇮🇳' },
  { code: 'mt', name: 'Malti', englishName: 'Maltese', flag: '🇲🇹' },
  { code: 'mi', name: 'Te Reo Māori', englishName: 'Maori', flag: '🇳🇿' },
  { code: 'mn', name: 'Монгол хэл', englishName: 'Mongolian', flag: '🇲🇳' },
  { code: 'ne', name: 'नेपाली', englishName: 'Nepali', flag: '🇳🇵' },
  { code: 'no', name: 'Norsk', englishName: 'Norwegian', flag: '🇳🇴' },
  { code: 'or', name: 'ଓଡ଼ିଆ', englishName: 'Odia', flag: '🇮🇳' },
  { code: 'om', name: 'Afaan Oromoo', englishName: 'Oromo', flag: '🇪🇹' },
  { code: 'ps', name: 'پښتو', englishName: 'Pashto', flag: '🇦🇫' },
  { code: 'fa', name: 'فارسی', englishName: 'Persian', flag: '🇮🇷' },
  { code: 'pl', name: 'Polski', englishName: 'Polish', flag: '🇵🇱' },
  { code: 'qu', name: 'Runasimi', englishName: 'Quechua', flag: '🇵🇪' },
  { code: 'ro', name: 'Română', englishName: 'Romanian', flag: '🇷🇴' },
  { code: 'sm', name: 'Gagana Samoa', englishName: 'Samoan', flag: '🇼🇸' },
  { code: 'sa', name: 'संस्कृतम्', englishName: 'Sanskrit', flag: '🇮🇳' },
  { code: 'gd', name: 'Gàidhlig', englishName: 'Scottish Gaelic', flag: '🏴󠁧󠁢󠁳󠁣󠁴󠁿' },
  { code: 'sr', name: 'Српски', englishName: 'Serbian', flag: '🇷🇸' },
  { code: 'sn', name: 'chiShona', englishName: 'Shona', flag: '🇿🇼' },
  { code: 'sd', name: 'سنڌي', englishName: 'Sindhi', flag: '🇵🇰' },
  { code: 'si', name: 'සිංහල', englishName: 'Sinhala', flag: '🇱🇰' },
  { code: 'sk', name: 'Slovenčina', englishName: 'Slovak', flag: '🇸🇰' },
  { code: 'sl', name: 'Slovenščina', englishName: 'Slovenian', flag: '🇸🇮' },
  { code: 'so', name: 'Soomaali', englishName: 'Somali', flag: '🇸🇴' },
  { code: 'st', name: 'Sesotho', englishName: 'Sesotho', flag: '🇿🇦' },
  { code: 'su', name: 'Basa Sunda', englishName: 'Sundanese', flag: '🇮🇩' },
  { code: 'sw', name: 'Kiswahili', englishName: 'Swahili', flag: '🇰🇪' },
  { code: 'sv', name: 'Svenska', englishName: 'Swedish', flag: '🇸🇪' },
  { code: 'tg', name: 'Тоҷикӣ', englishName: 'Tajik', flag: '🇹🇯' },
  { code: 'tt', name: 'Татар теле', englishName: 'Tatar', flag: '🇷🇺' },
  { code: 'ti', name: 'ትግርኛ', englishName: 'Tigrinya', flag: '🇪🇹' },
  { code: 'tk', name: 'Türkmençe', englishName: 'Turkmen', flag: '🇹🇲' },
  { code: 'uk', name: 'Українська', englishName: 'Ukrainian', flag: '🇺🇦' },
  { code: 'ug', name: 'ئۇيغۇرچە', englishName: 'Uyghur', flag: '🇨🇳' },
  { code: 'uz', name: 'Oʻzbekcha', englishName: 'Uzbek', flag: '🇺🇿' },
  { code: 'cy', name: 'Cymraeg', englishName: 'Welsh', flag: '🏴󠁧󠁢󠁷󠁬󠁳󠁿' },
  { code: 'xh', name: 'isiXhosa', englishName: 'Xhosa', flag: '🇿🇦' },
  { code: 'yi', name: 'ייִדיש', englishName: 'Yiddish', flag: '🇮🇱' },
  { code: 'yo', name: 'Yorùbá', englishName: 'Yoruba', flag: '🇳🇬' },
  { code: 'zu', name: 'isiZulu', englishName: 'Zulu', flag: '🇿🇦' },
  { code: 'kl', name: 'Kalaallisut', englishName: 'Greenlandic', flag: '🇬🇱' },
  { code: 'fo', name: 'Føroyskt', englishName: 'Faroese', flag: '🇫🇴' },
  { code: 'haw', name: 'ʻŌlelo Hawaiʻi', englishName: 'Hawaiian', flag: '🇺🇸' },
  { code: 'eo', name: 'Esperanto', englishName: 'Esperanto', flag: '🌐' },
];

/**
 * Pinned popular languages list
 */
export const POPULAR_LANGUAGES: WorldLanguage[] = WORLD_LANGUAGES.filter((l) => l.popular);

/**
 * All languages sorted alphabetically by English name
 */
export const ALL_WORLD_LANGUAGES: WorldLanguage[] = [...WORLD_LANGUAGES].sort((a, b) =>
  a.englishName.localeCompare(b.englishName)
);

/**
 * Find language by code, English name, or native name (case-insensitive)
 */
export function findLanguage(codeOrName: string): WorldLanguage | undefined {
  if (!codeOrName) return undefined;
  const clean = codeOrName.trim().toLowerCase();
  return WORLD_LANGUAGES.find(
    (l) =>
      l.code.toLowerCase() === clean ||
      l.englishName.toLowerCase() === clean ||
      l.name.toLowerCase() === clean
  );
}

/**
 * Strip any leading emoji or flag character from a string
 */
export function stripLeadingFlag(str: string): string {
  if (!str) return '';
  return str
    .replace(
      /^(\p{Extended_Pictographic}|\uD83C[\uDDE6-\uDDFF]{2}|\uD83C[\uDF00-\uDFFF]|\uD83D[\uDC00-\uDE4F]|\uD83E[\uDD00-\uDDFF]|\u2600-\u27BF)\s*/u,
      ''
    )
    .trim();
}

/**
 * Get formatted label for combobox items (WITHOUT leading flag, so the flag is never duplicated):
 * e.g. "বাংলা (Bengali)" or "English"
 */
export function formatLanguageDisplay(lang: WorldLanguage): string {
  if (lang.name.toLowerCase() === lang.englishName.toLowerCase()) {
    return lang.englishName;
  }
  return `${lang.name} (${lang.englishName})`;
}

/**
 * Get user-friendly display string for any language code or custom language name (with flag for badges/exports)
 */
export function getLanguageDisplayName(codeOrCustom: string): string {
  if (!codeOrCustom) return '🇧🇩 বাংলা (Bengali)';
  const matched = findLanguage(codeOrCustom);
  if (matched) {
    if (matched.name.toLowerCase() === matched.englishName.toLowerCase()) {
      return `${matched.flag} ${matched.englishName}`;
    }
    return `${matched.flag} ${matched.name} (${matched.englishName})`;
  }
  return `🌐 ${stripLeadingFlag(codeOrCustom)} (কাস্টম)`;
}
