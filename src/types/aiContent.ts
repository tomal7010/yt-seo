// ==========================================
// AI Content Studio Types & Interfaces
// ==========================================

export type VideoFormat = 'LONG' | 'SHORTS';
export type OutputLanguage =
  | 'bn'
  | 'en'
  | 'banglish'
  | 'hi'
  | 'ur'
  | 'ar'
  | 'es'
  | 'fr'
  | 'de'
  | 'pt'
  | 'pt-BR'
  | 'ru'
  | 'ja'
  | 'ko'
  | 'zh-Hans'
  | 'zh-Hant'
  | 'tr'
  | 'id'
  | 'ms'
  | 'it'
  | 'nl'
  | 'th'
  | 'vi'
  | 'ta'
  | 'te'
  | 'mr'
  | 'pa'
  | (string & {});
export type CreatorTone =
  | 'viral'
  | 'storytelling'
  | 'educational'
  | 'analytical'
  | 'humorous'
  | 'podcast'
  | 'mystery'
  | 'myth_busting'
  | 'news'
  | 'case_study'
  | 'dark_academia'
  | 'motivational'
  | 'fitness'
  | 'finance'
  | 'career'
  | 'gaming'
  | 'controversial'
  | 'interview'
  | 'cinematic_essay'
  | 'dramatic'
  | 'nostalgia'
  | 'lifestyle'
  | 'travel'
  | 'cooking'
  | 'calm_asmr'
  | 'diy_craft'
  | 'spiritual'
  | 'parenting'
  | 'shorts_punchy'
  | 'ai_futuristic'
  | 'survival'
  | 'champion_sports'
  | (string & {});

export interface ViralTitleOption {
  title: string;
  hookExplanation: string;
  estimatedCtr: number; // 1-100
}

export interface ScriptBodyPoint {
  pointTitle: string;
  narration: string;
  visualCue?: string;
}

export interface VideoScriptStructure {
  hook: string;
  hookVisualCue?: string;
  intro: string;
  introVisualCue?: string;
  bodyPoints: ScriptBodyPoint[];
  ctaAndOutro: string;
  outroVisualCue?: string;
  estimatedDuration?: string;
}

export interface ThumbnailIdeaOption {
  conceptTitle: string;
  visualDescription: string;
  textOverlay: string;
  colorPalette: string;
}

export interface AiGeneratedContent {
  topic: string;
  niche?: string;
  language: OutputLanguage;
  tone: CreatorTone;
  videoFormat: VideoFormat;
  viralTitles: ViralTitleOption[];
  script: VideoScriptStructure;
  seoDescription: string;
  thumbnailIdeas: ThumbnailIdeaOption[];
  tags: string; // 15 comma-separated tags
  tagsList: string[];
  createdAt: string;
}

export interface AiContentRequestBody {
  topic: string;
  niche?: string;
  language?: OutputLanguage;
  tone?: CreatorTone;
  videoFormat?: VideoFormat;
  apiKey?: string;
}

export interface AiContentApiResponse {
  success: boolean;
  data?: AiGeneratedContent;
  error?: string;
  message?: string;
}

export interface AiKeyStatusResponse {
  serverKeyConfigured: boolean;
}
