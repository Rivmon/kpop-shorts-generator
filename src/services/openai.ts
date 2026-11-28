import OpenAI from "openai";
import fs from "fs";
import { ScrapedNews } from "./news";
import { ShortsScript, VoiceConfig } from "../types";

function getOpenAIClient(): OpenAI {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) {
    throw new Error("OPENAI_API_KEY environment variable is missing.");
  }
  return new OpenAI({ apiKey });
}

export async function generateShortsScript(news: ScrapedNews): Promise<ShortsScript> {
  const openai = getOpenAIClient();

  const systemPrompt = `
You are an expert K-Pop viral content producer and Japanese scriptwriter for YouTube Shorts / TikTok.
Analyze the provided news article, verify facts, and produce an engaging, high-retention Japanese script for a 35-50 second video.

Structure:
1. Hook (0-5s): Catchy, dramatic headline, intriguing question in natural spoken Japanese.
2. Scenes (3 scenes, ~10s each): Core facts, artist reaction, fan reaction/impact.
3. Ending (5s): Call to action in Japanese (comment your thoughts, subscribe/like).

Choose the most suitable template:
- "breaking-news": Urgency, controversies, dating rumors, awards, sudden announcements.
- "comeback": New albums, teasers, music video records, concept photos.
- "concert": World tour announcements, stadium stages, live performance highlights.

Output MUST be strictly valid JSON matching this schema:
{
  "headline": "Short punchy Japanese headline (under 20 characters)",
  "koreanSummary": "Brief Korean summary of the news (2 sentences)",
  "template": "breaking-news" | "comeback" | "concert",
  "hook": {
    "id": "hook",
    "type": "hook",
    "badge": "速報" or "大注目",
    "title": "Hook title in Japanese",
    "japaneseText": "Spoken Japanese lines for the hook (natural, vivid, polite yet casual conversational)",
    "koreanText": "Korean translation",
    "imagePrompt": "Detailed English prompt for generating a vertical 9:16 high quality K-pop photo/visual"
  },
  "scenes": [
    {
      "id": "scene-1",
      "type": "news",
      "badge": "POINT 1",
      "title": "Scene 1 title in Japanese",
      "japaneseText": "Spoken Japanese lines",
      "koreanText": "Korean translation",
      "imagePrompt": "Detailed English prompt for scene 1 visual"
    },
    {
      "id": "scene-2",
      "type": "news",
      "badge": "POINT 2",
      "title": "Scene 2 title in Japanese",
      "japaneseText": "Spoken Japanese lines",
      "koreanText": "Korean translation",
      "imagePrompt": "Detailed English prompt for scene 2 visual"
    },
    {
      "id": "scene-3",
      "type": "highlight",
      "badge": "POINT 3",
      "title": "Scene 3 title in Japanese",
      "japaneseText": "Spoken Japanese lines",
      "koreanText": "Korean translation",
      "imagePrompt": "Detailed English prompt for scene 3 visual"
    }
  ],
  "ending": {
    "id": "ending",
    "type": "ending",
    "badge": "みんなの意見は？",
    "title": "Ending title in Japanese",
    "japaneseText": "皆さんはどう思いますか？コメント欄で教えてね！チャンネル登録と高評価も忘れずに！",
    "koreanText": "Ending Korean translation",
    "imagePrompt": "K-pop aesthetic concert lights background, vertical 9:16, stylish bokeh, colorful"
  }
}
`;

  const userPrompt = `
News Title: ${news.title}
Source URL: ${news.url}
Article Content:
${news.content}
`;

  const response = await openai.chat.completions.create({
    model: "gpt-4o",
    messages: [
      { role: "system", content: systemPrompt },
      { role: "user", content: userPrompt },
    ],
    response_format: { type: "json_object" },
    temperature: 0.7,
  });

  const content = response.choices[0].message.content;
  if (!content) {
    throw new Error("No response received from OpenAI");
  }

  return JSON.parse(content) as ShortsScript;
}

export async function generateOpenAITTS(
  text: string,
  outputPath: string,
  config: VoiceConfig["openai"]
): Promise<string> {
  const openai = getOpenAIClient();

  const response = await openai.audio.speech.create({
    model: config.model || "tts-1",
    voice: config.voice || "nova",
    input: text,
    speed: config.speed || 1.1,
    response_format: "mp3",
  });

  const buffer = Buffer.from(await response.arrayBuffer());
  fs.writeFileSync(outputPath, buffer);
  return outputPath;
}
