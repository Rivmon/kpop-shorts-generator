import axios from "axios";
import fs from "fs";
import { VoiceConfig } from "../types";
import { generateOpenAITTS } from "./openai";

/**
 * Calculates approximate duration of MP3 in seconds.
 * Fallback to text length calculation (approx 5-6 Japanese characters per second) if file is dummy.
 */
function getMp3DurationInSeconds(filePath: string, text: string): number {
  try {
    if (!fs.existsSync(filePath)) {
      return Math.max(3.0, text.length / 5.5);
    }

    const stats = fs.statSync(filePath);
    if (stats.size < 500) {
      // Dummy or empty file
      return Math.max(3.0, text.length / 5.5);
    }

    // Default bitrates for TTS: ElevenLabs and OpenAI TTS output 128kbps mp3 by default (16000 bytes/sec)
    // 128 kbps = 16,000 bytes/sec
    const approximateSeconds = stats.size / 16000;
    return Math.max(2.5, Number(approximateSeconds.toFixed(1)));
  } catch {
    return Math.max(3.0, text.length / 5.5);
  }
}

export async function generateSpeech({
  text,
  outputPath,
  voiceConfig,
  fps = 30,
}: {
  text: string;
  outputPath: string;
  voiceConfig: VoiceConfig;
  fps?: number;
}): Promise<{ durationInSeconds: number; durationInFrames: number; filePath: string }> {
  const elevenKey = process.env.ELEVENLABS_API_KEY;
  const openaiKey = process.env.OPENAI_API_KEY;
  let success = false;

  // 1. Try ElevenLabs
  if (voiceConfig.provider === "elevenlabs" && elevenKey && elevenKey !== "your_elevenlabs_api_key_here") {
    try {
      console.log(`[TTS] Generating with ElevenLabs: "${text.slice(0, 20)}..."`);
      const voiceId = voiceConfig.elevenlabs.voiceId || "21m00Tcm4TlvDq8ikWAM";
      const modelId = voiceConfig.elevenlabs.modelId || "eleven_multilingual_v2";

      const url = `https://api.elevenlabs.io/v1/text-to-speech/${voiceId}`;
      const response = await axios.post(
        url,
        {
          text,
          model_id: modelId,
          voice_settings: voiceConfig.elevenlabs.voiceSettings,
        },
        {
          headers: {
            "xi-api-key": elevenKey,
            "Content-Type": "application/json",
            Accept: "audio/mpeg",
          },
          responseType: "arraybuffer",
          timeout: 25000,
        }
      );

      fs.writeFileSync(outputPath, Buffer.from(response.data));
      success = true;
    } catch (err: any) {
      console.warn(`[TTS] ElevenLabs failed (${err.message}). Falling back to OpenAI TTS.`);
    }
  }

  // 2. Try OpenAI TTS fallback
  if (!success && openaiKey && openaiKey !== "your_openai_api_key_here") {
    try {
      console.log(`[TTS] Generating with OpenAI TTS fallback: "${text.slice(0, 20)}..."`);
      await generateOpenAITTS(text, outputPath, voiceConfig.openai);
      success = true;
    } catch (err: any) {
      console.warn(`[TTS] OpenAI TTS failed (${err.message}).`);
    }
  }

  // 3. Fallback for testing / offline without API keys
  if (!success) {
    console.log(`[TTS] Simulating voice generation (mock mode) for: "${text.slice(0, 20)}..."`);
    // Create an empty dummy file so Remotion doesn't break
    fs.writeFileSync(outputPath, Buffer.from([]));
  }

  const durationInSeconds = getMp3DurationInSeconds(outputPath, text);
  // Add 0.3s breathing room between scenes
  const durationInFrames = Math.ceil((durationInSeconds + 0.3) * fps);

  return {
    durationInSeconds,
    durationInFrames,
    filePath: outputPath,
  };
}
