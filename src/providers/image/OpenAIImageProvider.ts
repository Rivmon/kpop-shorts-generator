import fs from "fs";
import path from "path";
import axios from "axios";
import OpenAI from "openai";
import { IImageProvider, ImageOptions } from "./types";
import { MockImageProvider } from "./MockImageProvider";

export class OpenAIImageProvider implements IImageProvider {
  name = "OpenAIImageProvider";
  private client: OpenAI;
  private fallbackProvider = new MockImageProvider();

  constructor(apiKey?: string) {
    const key = apiKey || process.env.OPENAI_API_KEY;
    if (!key) {
      throw new Error("OPENAI_API_KEY is required for OpenAIImageProvider");
    }
    this.client = new OpenAI({ apiKey: key });
  }

  async generateImage(prompt: string, options: ImageOptions): Promise<string> {
    const dir = path.dirname(options.outputFilePath);
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });

    try {
      console.log(`    [DALL-E 3] Generating visual for: "${prompt.slice(0, 45)}..."`);
      const response = await this.client.images.generate({
        model: "dall-e-3",
        prompt: `${prompt}, 9:16 vertical orientation, K-POP concert stage, neon lights, professional photography style, ultra high quality, cinematic composition`,
        n: 1,
        size: "1024x1792",
      });

      const imageUrl = response.data?.[0]?.url;
      if (!imageUrl) {
        throw new Error("No image URL returned from DALL-E 3");
      }

      const download = await axios.get(imageUrl, { responseType: "arraybuffer" });
      const filePath = options.outputFilePath.replace(/\.[^.]+$/, ".png");
      fs.writeFileSync(filePath, Buffer.from(download.data));
      return filePath;
    } catch (error: any) {
      console.warn(`    ⚠️ DALL-E 3 generation notice (${error.message}). Using stylized K-pop procedural visual asset.`);
      return this.fallbackProvider.generateImage(prompt, options);
    }
  }
}
