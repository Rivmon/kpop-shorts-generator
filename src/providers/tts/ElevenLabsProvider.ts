import fs from "fs";
import path from "path";
import axios from "axios";
import { ITTSProvider, TTSOptions, TTSResult } from "./types";

export class ElevenLabsProvider implements ITTSProvider {
  name = "ElevenLabsProvider";
  private apiKey: string;
  private defaultVoiceId: string;

  constructor(apiKey?: string, voiceId?: string) {
    this.apiKey = apiKey || process.env.ELEVENLABS_API_KEY || "";
    this.defaultVoiceId = voiceId || process.env.ELEVENLABS_VOICE_ID || "21m00Tcm4TlvDq8ikWAM";
    if (!this.apiKey) {
      throw new Error("ELEVENLABS_API_KEY is required for ElevenLabsProvider");
    }
  }

  async generateSpeech(text: string, options: TTSOptions): Promise<TTSResult> {
    const voiceId = options.voiceId || this.defaultVoiceId;
    const fps = options.fps || 30;

    const response = await axios({
      method: "POST",
      url: `https://api.elevenlabs.io/v1/text-to-speech/${voiceId}`,
      headers: {
        "xi-api-key": this.apiKey,
        "Content-Type": "application/json",
      },
      data: {
        text,
        model_id: "eleven_multilingual_v2",
        voice_settings: {
          stability: options.stability ?? 0.5,
          similarity_boost: options.similarityBoost ?? 0.8,
          style: 0.1,
          use_speaker_boost: true,
        },
      },
      responseType: "arraybuffer",
    });

    const dir = path.dirname(options.outputFilePath);
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });

    fs.writeFileSync(options.outputFilePath, Buffer.from(response.data));

    // Approximate duration from character count if header parsing is absent
    const durationInSeconds = Math.max(2.5, text.length / 6.5);
    const durationInFrames = Math.round(durationInSeconds * fps);

    return {
      audioPath: options.outputFilePath,
      durationInSeconds,
      durationInFrames,
    };
  }
}
