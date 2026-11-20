import { NextResponse } from 'next/server';
import { findLanguage } from '@/constants/languages';
import { findCreatorTone } from '@/constants/creatorTones';
import type {
  AiContentRequestBody,
  AiGeneratedContent,
  OutputLanguage,
  CreatorTone,
  VideoFormat,
  ViralTitleOption,
  ThumbnailIdeaOption,
  VideoScriptStructure,
} from '@/types';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

/**
 * Remove markdown code blocks if the model wrapped the JSON in ```json ... ```
 */
function extractJsonPayload(rawText: string): string {
  let cleaned = rawText.trim();
  if (cleaned.startsWith('```json')) {
    cleaned = cleaned.replace(/^```json\s*/, '').replace(/\s*```$/, '');
  } else if (cleaned.startsWith('```')) {
    cleaned = cleaned.replace(/^```\s*/, '').replace(/\s*```$/, '');
  }
  return cleaned.trim();
}

interface GeminiModelListItem {
  name: string;
  supportedGenerationMethods?: string[];
  displayName?: string;
}

interface GeminiModelsListResponse {
  models?: GeminiModelListItem[];
}

/**
 * Auto-discover available active Gemini models from Google AI API
 */
async function discoverAvailableGeminiModels(apiKey: string): Promise<string[]> {
  try {
    const listEndpoint = `https://generativelanguage.googleapis.com/v1beta/models?key=${apiKey}`;
    const res = await fetch(listEndpoint, {
      signal: AbortSignal.timeout(5000),
    });
    if (!res.ok) return [];

    const data = (await res.json()) as GeminiModelsListResponse;
    if (!Array.isArray(data?.models)) return [];

    // Filter models supporting generateContent and containing "gemini" in name
    const validModels = data.models
      .filter((m) => {
        const hasGenerateContent =
          Array.isArray(m.supportedGenerationMethods) &&
          m.supportedGenerationMethods.includes('generateContent');
        const isGemini =
          typeof m.name === 'string' && m.name.toLowerCase().includes('gemini');
        return hasGenerateContent && isGemini;
      })
      .map((m) => m.name.replace(/^models\//, ''));

    // Sort to prioritize "flash" models first, then latest version
    validModels.sort((a, b) => {
      const aIsFlash = a.includes('flash') ? 1 : 0;
      const bIsFlash = b.includes('flash') ? 1 : 0;
      if (aIsFlash !== bIsFlash) return bIsFlash - aIsFlash;
      return b.localeCompare(a);
    });

    return validModels;
  } catch (err) {
    console.warn('Failed to dynamically discover Gemini models:', err);
    return [];
  }
}

/**
 * Generate AI Content via Google Gemini REST API
 */
async function callGeminiApi(
  apiKey: string,
  prompt: string
): Promise<string> {
  // Primary model is gemini-3.8-flash with fallback list:
  const candidateModels = ['gemini-3.8-flash', 'gemini-3.8-pro', 'gemini-2.5-flash'];
  let lastErrorMsg = 'Failed to generate content with BBT AI Secret Code';
  let hasTriedAutoDiscovery = false;

  for (let i = 0; i < candidateModels.length; i++) {
    const model = candidateModels[i];
    try {
      const modelEndpointName = model.startsWith('models/') ? model : `models/${model}`;
      const endpoint = `https://generativelanguage.googleapis.com/v1beta/${modelEndpointName}:generateContent?key=${apiKey}`;
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          contents: [
            {
              parts: [{ text: prompt }],
            },
          ],
          generationConfig: {
            responseMimeType: 'application/json',
            temperature: 0.7,
            maxOutputTokens: 8192,
          },
        }),
      });

      if (!response.ok) {
        const errorText = await response.text();
        lastErrorMsg = `BBT AI Secret Code (${model}) error [${response.status}]: ${errorText}`;

        // If API key itself is explicitly invalid, stop immediately with clear error
        if (errorText.includes('API_KEY_INVALID') || errorText.includes('BBT AI Secret Code not valid')) {
          throw new Error('আপনার প্রদানকৃত BBT AI Secret Code টি সঠিক নয়। অনুগ্রহ করে সঠিক কী দিন।');
        }

        // If 404 (model not found / deprecated), 400 (model issue), 429, 500, or 503
        if (
          response.status === 404 ||
          response.status === 400 ||
          response.status === 429 ||
          response.status === 500 ||
          response.status === 503
        ) {
          // If this is the last pre-configured candidate, attempt dynamic auto-discovery
          if (i === candidateModels.length - 1 && !hasTriedAutoDiscovery) {
            hasTriedAutoDiscovery = true;
            const discovered = await discoverAvailableGeminiModels(apiKey);
            for (const dm of discovered) {
              if (!candidateModels.includes(dm)) {
                candidateModels.push(dm);
              }
            }
          }
          continue;
        }
        throw new Error(lastErrorMsg);
      }

      const json = await response.json();
      const candidateText =
        json.candidates?.[0]?.content?.parts?.[0]?.text;

      if (!candidateText) {
        throw new Error('BBT AI Secret Code returned an empty response.');
      }

      return candidateText;
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : String(err);
      if (msg.includes('BBT AI Secret Code টি সঠিক নয়')) {
        throw err;
      }
      lastErrorMsg = msg;
    }
  }

  throw new Error(lastErrorMsg);
}

/**
 * Generate AI Content via OpenAI REST API (if user provides sk- key)
 */
async function callOpenAiApi(
  apiKey: string,
  prompt: string
): Promise<string> {
  const endpoint = 'https://api.openai.com/v1/chat/completions';
  const response = await fetch(endpoint, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      model: 'gpt-4o-mini',
      messages: [
        {
          role: 'system',
          content:
            'You are an elite YouTube Growth Strategist & Viral Scriptwriter. You MUST output strictly valid JSON conforming to the requested schema. Do not output conversational filler.',
        },
        {
          role: 'user',
          content: prompt,
        },
      ],
      response_format: { type: 'json_object' },
      temperature: 0.7,
    }),
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`OpenAI API error [${response.status}]: ${errorText}`);
  }

  const json = await response.json();
  const text = json.choices?.[0]?.message?.content;
  if (!text) {
    throw new Error('OpenAI API returned an empty response.');
  }

  return text;
}

/**
 * GET: Check if server environment has GEMINI_API_KEY or OPENAI_API_KEY configured
 */
export async function GET() {
  const hasServerKey = Boolean(
    process.env.GEMINI_API_KEY?.trim() || process.env.OPENAI_API_KEY?.trim()
  );
  return NextResponse.json({
    serverKeyConfigured: hasServerKey,
  });
}

/**
 * POST: Generate structured YouTube Viral Content Package
 */
export async function POST(request: Request) {
  try {
    let body: AiContentRequestBody;
    try {
      body = (await request.json()) as AiContentRequestBody;
    } catch {
      return NextResponse.json(
        { error: 'INVALID_REQUEST', message: 'অবৈধ রিকোয়েস্ট বডি প্রদান করা হয়েছে।' },
        { status: 400 }
      );
    }

    const topic = body.topic?.trim();
    if (!topic) {
      return NextResponse.json(
        { error: 'TOPIC_REQUIRED', message: 'ভিডিও টপিক বা আইডিয়া প্রদান করুন।' },
        { status: 400 }
      );
    }

    const niche = body.niche?.trim() || 'General YouTube';
    const rawLanguage = (body.language || 'bn').trim();
    const language: OutputLanguage = rawLanguage;
    const rawTone = (body.tone || 'storytelling').trim();
    const tone: CreatorTone = rawTone;
    const videoFormat: VideoFormat = body.videoFormat || 'LONG';

    // Extract API Key from request body, request headers, or server environment
    const authHeader = request.headers.get('authorization') || '';
    const bearerToken = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';

    const activeKey =
      body.apiKey?.trim() ||
      request.headers.get('x-gemini-api-key')?.trim() ||
      request.headers.get('x-ai-api-key')?.trim() ||
      bearerToken ||
      process.env.GEMINI_API_KEY?.trim() ||
      process.env.OPENAI_API_KEY?.trim() ||
      '';

    if (!activeKey) {
      return NextResponse.json(
        {
          error: 'BBT_AI_Secret_Code_REQUIRED',
          message: 'AI কন্টেন্ট জেনারেট করতে আপনার BBT AI Secret Code দিন।',
        },
        { status: 401 }
      );
    }

    // Comprehensive Language Resolution & Strict Guidelines
    const matchedLang = findLanguage(rawLanguage);
    let languageLabel = 'বাংলা (Bengali)';
    let languageInstructions = '';

    if (
      matchedLang?.code === 'bn' ||
      rawLanguage.toLowerCase() === 'bn' ||
      rawLanguage.toLowerCase() === 'bengali'
    ) {
      languageLabel = '🇧🇩 বাংলা (Bengali)';
      languageInstructions = `
- TARGET LANGUAGE: Bengali (বাংলা).
- Generate ALL output content (viralTitles, hook, intro, body points narration & pointTitle, ctaAndOutro, seoDescription, thumbnailIdeas conceptTitle & textOverlay, tags) in natural, fluent, native Bengali (বাংলা script).
- Write the script exactly as a top Bangladeshi/Bengali YouTube creator speaks on camera (friendly, engaging, creator tone).
- Retain common English creator terms where natural in modern tech/vlog videos (e.g., AI, YouTube, SEO, Algorithm, Prompt, Viral, Monetization, Studio, Shorts, Thumbnail).
- Ensure the script has natural Bengali cadence, genuine storytelling emotion, and high conversational momentum.
`;
    } else if (
      matchedLang?.code === 'banglish' ||
      rawLanguage.toLowerCase() === 'banglish'
    ) {
      languageLabel = '🇧🇩 Banglish (Mixed Bengali & English)';
      languageInstructions = `
- TARGET LANGUAGE: Banglish (Conversational Bengali mixed fluidly with English creator vocabulary).
- Generate all content in natural Banglish exactly as popular tech & youth creators speak in Bangladesh.
- Use English/Latin script for Banglish (or natural mixed script where appropriate for modern YouTube audiences).
`;
    } else if (
      matchedLang?.code === 'en' ||
      rawLanguage.toLowerCase() === 'en' ||
      rawLanguage.toLowerCase() === 'english'
    ) {
      languageLabel = '🇺🇸 English';
      languageInstructions = `
- TARGET LANGUAGE: English.
- Generate everything in high-impact international YouTube creator style (similar to MrBeast, Ali Abdaal, or vidIQ).
- Use sharp, modern, conversational English optimized for retention, curiosity gap, and global reach.
`;
    } else if (matchedLang) {
      // Any of 100+ recognized world languages (e.g. Hindi, Urdu, Arabic, Spanish, French, German, Japanese, Korean, Russian, Turkish, etc.)
      languageLabel = `${matchedLang.flag} ${matchedLang.name} (${matchedLang.englishName})`;
      languageInstructions = `
- TARGET WORLD LANGUAGE: ${matchedLang.englishName} (${matchedLang.name}).
- MANDATORY LANGUAGE ENFORCEMENT: Generate ALL output content (viralTitles, hook, intro, body points narration & pointTitle, ctaAndOutro, seoDescription, thumbnailIdeas conceptTitle & textOverlay, tags) 100% naturally, fluently, and idiomatically in ${matchedLang.englishName} (${matchedLang.name}).
- ALWAYS use the authentic native script of ${matchedLang.englishName} (${matchedLang.name}) with accurate grammar, spelling, and native speech patterns (e.g. Arabic script for Arabic/Urdu, Devanagari for Hindi/Marathi, Cyrillic for Russian/Ukrainian, Hangul for Korean, Kanji/Kana for Japanese, Hanzi for Chinese, Latin script for European/Indonesian/etc.).
- Write the video script, hooks, and titles in the high-retention, engaging style of a top native YouTube creator in the ${matchedLang.englishName} creator community.
- Keep universally recognized tech/YouTube terminology (e.g. YouTube, AI, SEO, Shorts, Algorithm) where standard in that language's YouTube creator ecosystem.
- Do NOT output robotic machine translation; ensure cultural resonance and authentic phrasing.
`;
    } else {
      // Custom language or regional dialect entered by user
      languageLabel = `🌐 Custom Language: "${rawLanguage}"`;
      languageInstructions = `
- TARGET CUSTOM LANGUAGE / DIALECT: "${rawLanguage}".
- MANDATORY LANGUAGE ENFORCEMENT: Generate ALL output content (viralTitles, hook, intro, body points, ctaAndOutro, seoDescription, thumbnailIdeas, tags) naturally and fluently in "${rawLanguage}".
- Write the script and titles authentically using expressions, idioms, and vocabulary native to speakers and creators of "${rawLanguage}".
`;
    }

    // Tone & Creator Persona resolution
    const matchedTone = findCreatorTone(rawTone);
    let toneLabel = '📖 Storytelling & Engaging';
    let toneInstructions = '';

    if (matchedTone) {
      toneLabel = `${matchedTone.icon} ${matchedTone.label} (${matchedTone.bengaliLabel})`;
      toneInstructions = `
- TARGET CREATOR TONE & PERSONA: ${matchedTone.label} (${matchedTone.bengaliLabel}).
- STYLE GUIDELINE: ${matchedTone.instruction}
- Strictly embed this persona into all titles, the first 3-second hook, spoken narration dialogue, pacing, transitions, and the call-to-action outro.
`;
    } else {
      toneLabel = `✍️ Custom Creator Style: "${rawTone}"`;
      toneInstructions = `
- TARGET CUSTOM CREATOR PERSONA / TONE: "${rawTone}".
- STYLE GUIDELINE: Emulate the specific personality, pacing, speech mannerisms, vocabulary, and emotional resonance of "${rawTone}".
- Tailor the hook, script narration, titles, and visual cues to authentically represent this creator persona.
`;
    }

    // Video format details
    const formatDetails =
      videoFormat === 'SHORTS'
        ? `
- YouTube Shorts format (Vertical 9:16, 60 seconds duration max).
- Script length MUST be 130–160 words total (around 50-60 seconds spoken).
- The hook must hit in the first 0–3 seconds with an immediate visual and auditory pattern-interrupt.
- Fast, punchy transitions between points with zero boring filler.
`
        : `
- Long-form YouTube Video format (8–15 minutes duration).
- Comprehensive storytelling script with clear narrative progression, tension loops, and retention hooks.
- Body points must include actionable deep-dive insights, practical examples, and clear visual/B-roll instructions.
`;

    const systemPrompt = `
You are an elite YouTube Growth Strategist, Viral Content Architect, and High-Retention Scriptwriter.
Your goal is to engineer a high-performing YouTube content package that maximizes Click-Through Rate (CTR) and Average View Duration (AVD).

INPUT SPECIFICATIONS:
- Topic / Video Idea: "${topic}"
- Niche / Category: "${niche}"
- Video Format: ${videoFormat} (${formatDetails})
- Target Language: ${languageLabel}
- Creator Tone & Style: ${toneLabel}

CRITICAL LANGUAGE ENFORCEMENT:
${languageInstructions}

CRITICAL CREATOR TONE & PERSONA ENFORCEMENT:
${toneInstructions}

OUTPUT REQUIREMENTS:
You MUST return ONLY a strictly valid JSON object without any markdown code fences or explanatory text outside the JSON.
The JSON must adhere to this exact schema:

{
  "viralTitles": [
    {
      "title": "High-CTR Title Option 1",
      "hookExplanation": "Psychological trigger explaining why this title converts (e.g., Negativity bias, curiosity gap, or clear timeline benefit)",
      "estimatedCtr": 94
    },
    {
      "title": "High-CTR Title Option 2",
      "hookExplanation": "Psychological trigger explanation",
      "estimatedCtr": 91
    },
    {
      "title": "High-CTR Title Option 3",
      "hookExplanation": "Psychological trigger explanation",
      "estimatedCtr": 88
    },
    {
      "title": "High-CTR Title Option 4",
      "hookExplanation": "Psychological trigger explanation",
      "estimatedCtr": 86
    },
    {
      "title": "High-CTR Title Option 5",
      "hookExplanation": "Psychological trigger explanation",
      "estimatedCtr": 84
    }
  ],
  "script": {
    "hook": "Word-for-word spoken hook. Pattern interrupt that grabs the viewer's attention instantly.",
    "hookVisualCue": "Visual / B-roll / Motion graphics / Sound effect direction for the hook.",
    "intro": "Word-for-word spoken intro. Value promise that tells the viewer exactly what they will gain and sets up open loops.",
    "introVisualCue": "Visual cue for the intro.",
    "bodyPoints": [
      {
        "pointTitle": "Step 1: Point Title",
        "narration": "Full spoken dialogue / teleprompter text for this section (detailed, authentic, engaging).",
        "visualCue": "B-roll, screen capture, on-screen text graphics, or demonstration direction."
      },
      {
        "pointTitle": "Step 2: Point Title",
        "narration": "Full spoken dialogue for step 2.",
        "visualCue": "Visual cue for step 2."
      },
      {
        "pointTitle": "Step 3: Point Title",
        "narration": "Full spoken dialogue for step 3.",
        "visualCue": "Visual cue for step 3."
      }
    ],
    "ctaAndOutro": "Spoken high-converting Call-to-Action & Outro that naturally guides viewers to subscribe, comment, and click the next video.",
    "outroVisualCue": "End screen / card recommendation visual cue.",
    "estimatedDuration": "${videoFormat === 'SHORTS' ? '55 seconds' : '10–12 minutes'}"
  },
  "seoDescription": "Ready-to-paste YouTube description with high keyword density, video overview, formatted timestamps template (e.g. 00:00 Intro, 01:20 Secret Hack), learning checklist, and 3-5 relevant hashtags.",
  "thumbnailIdeas": [
    {
      "conceptTitle": "Concept 1: Shock & Before/After",
      "visualDescription": "Detailed composition: facial expression, camera angle, high-contrast background elements, lighting.",
      "textOverlay": "2-4 punchy bold words",
      "colorPalette": "Contrasting color scheme (e.g., Electric Yellow on Obsidian Black)"
    },
    {
      "conceptTitle": "Concept 2: Curiosity & The Secret",
      "visualDescription": "Visual layout and composition details.",
      "textOverlay": "2-4 punchy words",
      "colorPalette": "Contrasting color scheme (e.g., Neon Cyan on Deep Navy)"
    },
    {
      "conceptTitle": "Concept 3: Authority & Result Showcase",
      "visualDescription": "Visual layout and composition details.",
      "textOverlay": "2-4 punchy words",
      "colorPalette": "Contrasting color scheme (e.g., Fire Orange on Dark Charcoal)"
    }
  ],
  "tags": "tag1, tag2, tag3, tag4, tag5, tag6, tag7, tag8, tag9, tag10, tag11, tag12, tag13, tag14, tag15",
  "tagsList": ["tag1", "tag2", "tag3", "tag4", "tag5", "tag6", "tag7", "tag8", "tag9", "tag10", "tag11", "tag12", "tag13", "tag14", "tag15"]
}
`;

    let rawOutput: string;
    if (activeKey.startsWith('sk-')) {
      rawOutput = await callOpenAiApi(activeKey, systemPrompt);
    } else {
      rawOutput = await callGeminiApi(activeKey, systemPrompt);
    }

    const cleanedJson = extractJsonPayload(rawOutput);
    let parsed: Record<string, unknown>;
    try {
      parsed = JSON.parse(cleanedJson) as Record<string, unknown>;
    } catch (parseErr) {
      console.error('Failed to parse AI response JSON:', parseErr, cleanedJson);
      return NextResponse.json(
        {
          error: 'AI_PARSE_ERROR',
          message: 'AI থেকে প্রস্তুতকৃত কন্টেন্ট পার্স করতে সমস্যা হয়েছে। অনুগ্রহ করে আবার চেষ্টা করুন।',
        },
        { status: 502 }
      );
    }

    // Normalize and sanitize tags
    let tagsString = '';
    let tagsList: string[] = [];

    if (typeof parsed.tags === 'string') {
      tagsString = parsed.tags;
      tagsList = parsed.tags
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean);
    } else if (Array.isArray(parsed.tags)) {
      tagsList = parsed.tags.map(String).map((t) => t.trim()).filter(Boolean);
      tagsString = tagsList.join(', ');
    }

    if (Array.isArray(parsed.tagsList) && parsed.tagsList.length > 0) {
      tagsList = parsed.tagsList.map(String).map((t) => t.trim()).filter(Boolean);
      if (!tagsString) {
        tagsString = tagsList.join(', ');
      }
    }

    // Normalize viral titles
    const viralTitles = (
      Array.isArray(parsed.viralTitles) ? parsed.viralTitles : []
    ).map((t: unknown) => {
      const item = t as Record<string, unknown>;
      return {
        title: String(item?.title || ''),
        hookExplanation: String(item?.hookExplanation || ''),
        estimatedCtr: typeof item?.estimatedCtr === 'number' ? item.estimatedCtr : 85,
      };
    }) as ViralTitleOption[];

    // Normalize script
    const scriptRaw = (parsed.script || {}) as Record<string, unknown>;
    const bodyPointsRaw = Array.isArray(scriptRaw.bodyPoints) ? scriptRaw.bodyPoints : [];
    const script: VideoScriptStructure = {
      hook: String(scriptRaw.hook || ''),
      hookVisualCue: scriptRaw.hookVisualCue ? String(scriptRaw.hookVisualCue) : undefined,
      intro: String(scriptRaw.intro || ''),
      introVisualCue: scriptRaw.introVisualCue ? String(scriptRaw.introVisualCue) : undefined,
      bodyPoints: bodyPointsRaw.map((bp: unknown) => {
        const p = bp as Record<string, unknown>;
        return {
          pointTitle: String(p?.pointTitle || ''),
          narration: String(p?.narration || ''),
          visualCue: p?.visualCue ? String(p.visualCue) : undefined,
        };
      }),
      ctaAndOutro: String(scriptRaw.ctaAndOutro || ''),
      outroVisualCue: scriptRaw.outroVisualCue ? String(scriptRaw.outroVisualCue) : undefined,
      estimatedDuration: scriptRaw.estimatedDuration
        ? String(scriptRaw.estimatedDuration)
        : videoFormat === 'SHORTS'
        ? '60 sec'
        : '10–12 min',
    };

    // Normalize thumbnail ideas
    const thumbnailIdeas = (
      Array.isArray(parsed.thumbnailIdeas) ? parsed.thumbnailIdeas : []
    ).map((th: unknown, idx: number) => {
      const item = th as Record<string, unknown>;
      return {
        conceptTitle: String(item?.conceptTitle || `Concept ${idx + 1}`),
        visualDescription: String(item?.visualDescription || ''),
        textOverlay: String(item?.textOverlay || ''),
        colorPalette: String(item?.colorPalette || 'High-contrast vibrant colors'),
      };
    }) as ThumbnailIdeaOption[];

    const finalContent: AiGeneratedContent = {
      topic,
      niche,
      language,
      tone,
      videoFormat,
      viralTitles,
      script,
      seoDescription: String(parsed.seoDescription || ''),
      thumbnailIdeas,
      tags: tagsString,
      tagsList,
      createdAt: new Date().toISOString(),
    };

    return NextResponse.json({
      success: true,
      data: finalContent,
    });
  } catch (error: unknown) {
    console.error('AI Content Studio Route Error:', error);
    const errorMessage = error instanceof Error ? error.message : 'অপ্রত্যাশিত ত্রুটি ঘটেছে।';

    return NextResponse.json(
      {
        error: 'GENERATION_FAILED',
        message: `কন্টেন্ট তৈরিতে ব্যর্থ: ${errorMessage}`,
      },
      { status: 500 }
    );
  }
}
