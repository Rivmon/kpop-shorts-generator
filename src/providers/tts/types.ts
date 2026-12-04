import { SubtitleWord } from "../../types";

export interface TTSOptions {
  voiceId?: string;
  speed?: number; // default 1.12
  style?: number;
  stability?: number;
  similarityBoost?: number;
  outputFilePath: string;
  fps?: number;
  /** Display text -> spoken reading overrides, applied to the TTS input only. */
  pronunciation?: Record<string, string>;
}

/**
 * Replace display strings with their spoken readings (longest keys first).
 * Used so e.g. アイユ is spoken as あゆ while captions keep アイユ.
 */
export function applyPronunciationMap(
  text: string,
  map?: Record<string, string>
): string {
  if (!map) return text;
  let out = text;
  for (const key of Object.keys(map).sort((a, b) => b.length - a.length)) {
    out = out.split(key).join(map[key]);
  }
  return out;
}

/** Inverse of applyPronunciationMap, for restoring caption word text. */
export function restoreDisplayText(
  text: string,
  map?: Record<string, string>
): string {
  if (!map) return text;
  let out = text;
  const entries = Object.entries(map).sort((a, b) => b[1].length - a[1].length);
  for (const [display, reading] of entries) {
    out = out.split(reading).join(display);
  }
  return out;
}

export interface TTSResult {
  audioPath: string;
  durationInSeconds: number;
  durationInFrames: number;
  words?: SubtitleWord[];
}

export interface ITTSProvider {
  name: string;
  generateSpeech(text: string, options: TTSOptions): Promise<TTSResult>;
}
