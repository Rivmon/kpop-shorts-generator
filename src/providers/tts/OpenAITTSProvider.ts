import fs from "fs";
import path from "path";
import OpenAI from "openai";
import { ITTSProvider, TTSOptions, TTSResult } from "./types";

export class OpenAITTSProvider implements ITTSProvider {
  name = "OpenAITTSProvider";
  private client: OpenAI;

  constructor(apiKey?: string) {
    const key = apiKey || process.env.OPENAI_API_KEY;
    if (!key) {
      throw new Error("OPENAI_API_KEY is required for OpenAITTSProvider");
    }
    this.client = new OpenAI({ apiKey: key });
  }

  async generateSpeech(text: string, options: TTSOptions): Promise<TTSResult> {
    const fps = options.fps || 30;
    console.log(`    [OpenAI TTS] Synthesizing speech with voice: "nova" (${text.slice(0, 30)}...)`);

    const response = await this.client.audio.speech.create({
      model: "tts-1",
      voice: "nova", // 20s female, energetic & friendly YouTuber voice
      input: text,
      speed: options.speed || 1.15,
      response_format: "wav", // Real PCM WAV audio
    });

    const buffer = Buffer.from(await response.arrayBuffer());
    const dir = path.dirname(options.outputFilePath);
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });

    fs.writeFileSync(options.outputFilePath, buffer);

    // Calculate actual WAV duration from file size (PCM 24kHz 16-bit mono = 48,000 bytes/sec)
    let durationInSeconds = Math.max(2.5, text.length / 6.5);
    if (buffer.length > 44) {
      const dataSize = buffer.length - 44;
      // 24000 Hz * 1 channel * 2 bytes = 48000 bytes/sec
      const calculatedSec = dataSize / 48000;
      if (calculatedSec > 1) {
        durationInSeconds = Number(calculatedSec.toFixed(2));
      }
    }
    const durationInFrames = Math.round(durationInSeconds * fps);

    return {
      audioPath: options.outputFilePath,
      durationInSeconds,
      durationInFrames,
    };
  }
}
