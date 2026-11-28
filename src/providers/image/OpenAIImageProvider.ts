import fs from "fs";
import path from "path";
import axios from "axios";
import OpenAI from "openai";
import { IImageProvider, ImageOptions } from "./types";

export class OpenAIImageProvider implements IImageProvider {
  name = "OpenAIImageProvider";
  private client: OpenAI;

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

    const response = await this.client.images.generate({
      model: "dall-e-3",
      prompt: `${prompt}, 9:16 vertical orientation, K-POP concert stage, neon lights, professional photography style, ultra high quality, cinematic composition`,
      n: 1,
      size: "1024x1792",
      response_format: "url",
    });

    const imageUrl = response.data?.[0]?.url;
    if (!imageUrl) {
      throw new Error("Failed to get image URL from DALL-E 3");
    }

    const downloadResponse = await axios({
      method: "GET",
      url: imageUrl,
      responseType: "arraybuffer",
    });

    fs.writeFileSync(options.outputFilePath, Buffer.from(downloadResponse.data));
    return options.outputFilePath;
  }
}
