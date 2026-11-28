import { SubtitleWord } from "../../types";

export interface TTSOptions {
  voiceId?: string;
  speed?: number; // default 1.12
  stability?: number;
  similarityBoost?: number;
  outputFilePath: string;
  fps?: number;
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
