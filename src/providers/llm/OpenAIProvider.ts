import OpenAI from "openai";
import { ILLMProvider, LLMAnalysisOptions } from "./types";
import { ShortsScript, TemplateType } from "../../types";

export class OpenAIProvider implements ILLMProvider {
  name = "OpenAIProvider";
  private client: OpenAI;
  private model: string;

  constructor(apiKey?: string, model = "gpt-4o") {
    const key = apiKey || process.env.OPENAI_API_KEY;
    if (!key) {
      throw new Error("OPENAI_API_KEY is required for OpenAIProvider");
    }
    this.client = new OpenAI({ apiKey: key });
    this.model = model;
  }

  async generateScript(options: LLMAnalysisOptions): Promise<ShortsScript> {
    const systemPrompt = `You are an elite K-POP news shorts producer & Japanese scriptwriter.
Target audience: Japanese Gen-Z / 10s~20s K-pop fans on TikTok/YouTube Shorts/Reels.
Tone: Energetic, friendly 20-something Japanese female host. Natural spoken standard Japanese (not robotic announcer, not exaggerated anime voice).
Use natural phrases like 「え、待って！」「なんと！」「ついに！」「これは見逃せない！」「みんなはどう思う？」 appropriately.

Template types: "concert" | "comeback" | "breaking-news" | "record-achievement" | "entertainment" | "serious-news".
Return STRICT JSON format matching the schema:
{
  "headline": string,
  "koreanSummary": string,
  "template": string,
  "tags": string[],
  "hook": {
    "id": "hook",
    "type": "hook",
    "badge": "速報",
    "title": string,
    "japaneseText": string,
    "koreanText": string,
    "durationInSeconds": number (approx 3.0~4.0),
    "imagePrompt": string (English visual prompt for DALL-E 3),
    "sfxType": "impact" | "whoosh" | "pop"
  },
  "scenes": [
    {
      "id": string,
      "type": "news" | "highlight",
      "badge": string,
      "title": string,
      "japaneseText": string,
      "koreanText": string,
      "durationInSeconds": number (approx 4.0~5.5),
      "imagePrompt": string,
      "sfxType": "pop" | "whoosh" | "click" | "sparkle"
    }
  ],
  "ending": {
    "id": "ending",
    "type": "ending",
    "badge": "みんなの意見は？",
    "title": string,
    "japaneseText": string,
    "koreanText": string,
    "durationInSeconds": number (approx 3.5~4.5),
    "imagePrompt": string,
    "sfxType": "pop"
  }
}`;

    const userPrompt = `News Content / URL:
${options.articleText || options.url || "Latest K-POP Concert World Tour Announcement"}
Suggested template: ${options.templateHint || "auto-detect"}`;

    const response = await this.client.chat.completions.create({
      model: this.model,
      response_format: { type: "json_object" },
      temperature: 0.7,
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: userPrompt },
      ],
    });

    const content = response.choices[0]?.message?.content;
    if (!content) {
      throw new Error("Failed to receive response from OpenAI");
    }

    const parsed = JSON.parse(content) as ShortsScript;
    return parsed;
  }

  async factCheck(articleText: string, officialSourceUrl?: string) {
    const prompt = `Fact-check this K-pop news article against official announcements. Verify dates, artist names, venues, and whether it's official or rumor.
Article:
${articleText}
Source: ${officialSourceUrl || "Not specified"}

Respond in JSON:
{
  "isVerified": boolean,
  "confidenceScore": number (0.0 to 1.0),
  "notes": string[]
}`;

    const response = await this.client.chat.completions.create({
      model: this.model,
      response_format: { type: "json_object" },
      temperature: 0.2,
      messages: [{ role: "user", content: prompt }],
    });

    return JSON.parse(response.choices[0]?.message?.content || "{}");
  }
}
