import fs from "fs";
import path from "path";
import axios from "axios";
import { execFile } from "child_process";
import { promisify } from "util";
import {
  ITTSProvider,
  TTSOptions,
  TTSResult,
  applyPronunciationMap,
  restoreDisplayText,
} from "./types";
import { SubtitleWord } from "../../types";

const execFileAsync = promisify(execFile);

interface ElevenAlignment {
  characters: string[];
  character_start_times_seconds: number[];
  character_end_times_seconds: number[];
}

function resolveFfmpeg(): string {
  const candidates = [
    path.join(
      process.cwd(),
      "node_modules",
      "@remotion",
      "compositor-win32-x64-msvc",
      "ffmpeg.exe"
    ),
    "ffmpeg",
  ];
  for (const c of candidates) {
    if (c === "ffmpeg" || fs.existsSync(c)) return c;
  }
  return "ffmpeg";
}

/**
 * Build karaoke subtitle words from ElevenLabs character alignment.
 * Uses the same phrase chunking as splitJapaneseIntoWords, but maps each
 * chunk to the real spoken start/end times instead of estimating them
 * from character counts.
 */
function buildWordsFromAlignment(
  text: string,
  alignment: ElevenAlignment,
  fps: number
): SubtitleWord[] | undefined {
  const starts = alignment.character_start_times_seconds;
  const ends = alignment.character_end_times_seconds;
  if (!starts?.length || starts.length !== ends.length) return undefined;

  const tokens = text
    .split(/([、。！？\s]+|(?<=[はがをにへとで]))/)
    .filter((t) => t && t.trim().length > 0);
  if (!tokens.length) return undefined;

  // Map a character offset in the input text to an alignment index.
  // ElevenLabs alignment covers the (possibly normalized) text; when the
  // lengths differ, scale positions proportionally.
  const alignLen = starts.length;
  const idx = (charPos: number) =>
    Math.max(
      0,
      Math.min(
        alignLen - 1,
        text.length === alignLen
          ? charPos
          : Math.round((charPos * alignLen) / Math.max(1, text.length))
      )
    );

  const words: SubtitleWord[] = [];
  let offset = 0;
  for (const token of tokens) {
    const startSec = starts[idx(offset)];
    const endSec = ends[idx(offset + token.length - 1)];
    words.push({
      word: token,
      startFrame: Math.max(0, Math.round(startSec * fps)),
      endFrame: Math.max(1, Math.round(endSec * fps)),
    });
    offset += token.length;
  }
  return words.length ? words : undefined;
}

export class ElevenLabsProvider implements ITTSProvider {
  name = "ElevenLabsProvider";
  private apiKey: string;
  private defaultVoiceId: string;

  constructor(apiKey?: string, voiceId?: string) {
    this.apiKey = apiKey || process.env.ELEVENLABS_API_KEY || "";
    this.defaultVoiceId =
      voiceId || process.env.ELEVENLABS_VOICE_ID || "21m00Tcm4TlvDq8ikWAM";
    if (!this.apiKey) {
      throw new Error("ELEVENLABS_API_KEY is required for ElevenLabsProvider");
    }
  }

  async generateSpeech(text: string, options: TTSOptions): Promise<TTSResult> {
    const voiceId = options.voiceId || this.defaultVoiceId;
    const fps = options.fps || 30;
    // Pronunciation overrides apply to the spoken input only; captions
    // are restored to the display text below.
    const spokenText = applyPronunciationMap(text, options.pronunciation);
    const targetSpeed = options.speed ?? 1.0;
    const apiSpeed = Math.min(Math.max(targetSpeed, 0.7), 1.2);
    const atempoFactor = targetSpeed / apiSpeed;

    console.log(
      `    [ElevenLabs] voice=${voiceId} voice_settings=${JSON.stringify({
        stability: options.stability ?? 0.5,
        similarity_boost: options.similarityBoost ?? 0.8,
        style: options.style ?? 0.1,
        speed: apiSpeed,
      })} atempo=${atempoFactor.toFixed(4)} (${spokenText.slice(0, 30)}...)`
    );

    // with-timestamps returns character-level alignment alongside the audio,
    // which gives exact scene durations and karaoke word timings.
    const response = await axios({
      method: "POST",
      url: `https://api.elevenlabs.io/v1/text-to-speech/${voiceId}/with-timestamps`,
      headers: {
        "xi-api-key": this.apiKey,
        "Content-Type": "application/json",
      },
      data: {
        text: spokenText,
        model_id: "eleven_multilingual_v2",
        voice_settings: {
          stability: options.stability ?? 0.5,
          similarity_boost: options.similarityBoost ?? 0.8,
          style: options.style ?? 0.1,
          use_speaker_boost: true,
          speed: apiSpeed,
        },
      },
    });

    const audioBase64: string | undefined = response.data?.audio_base64;
    if (!audioBase64) {
      throw new Error("ElevenLabs response did not include audio_base64");
    }
    const alignment: ElevenAlignment | undefined =
      response.data?.alignment || response.data?.normalized_alignment;

    const dir = path.dirname(options.outputFilePath);
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });

    // The API returns MP3; convert to 24kHz mono WAV like the other
    // providers so downstream duration math and Remotion agree.
    const mp3Path = options.outputFilePath + ".src.mp3";
    fs.writeFileSync(mp3Path, Buffer.from(audioBase64, "base64"));
    try {
      await execFileAsync(resolveFfmpeg(), [
        "-y",
        "-v",
        "error",
        "-i",
        mp3Path,
        "-ar",
        "24000",
        "-ac",
        "1",
        "-sample_fmt",
        "s16",
        options.outputFilePath,
      ]);
    } finally {
      fs.rmSync(mp3Path, { force: true });
    }

    // API speed caps at 1.2; reach higher effective speeds with atempo.
    if (atempoFactor > 1.001) {
      const tmpWav = options.outputFilePath + ".atempo.wav";
      await execFileAsync(resolveFfmpeg(), [
        "-y", "-v", "error",
        "-i", options.outputFilePath,
        "-filter:a", `atempo=${atempoFactor.toFixed(4)}`,
        "-ar", "24000", "-ac", "1", "-sample_fmt", "s16",
        tmpWav,
      ]);
      fs.renameSync(tmpWav, options.outputFilePath);
    }

    // Real duration from the WAV payload (24kHz * 16bit * mono = 48000 B/s),
    // falling back to the alignment end time.
    let durationInSeconds = 0;
    try {
      const size = fs.statSync(options.outputFilePath).size;
      durationInSeconds = Math.max(0, (size - 44) / 48000);
    } catch {
      durationInSeconds = 0;
    }
    if (!durationInSeconds && alignment?.character_end_times_seconds?.length) {
      const ends = alignment.character_end_times_seconds;
      durationInSeconds = ends[ends.length - 1];
    }
    if (!durationInSeconds) {
      throw new Error("Could not determine ElevenLabs audio duration");
    }
    const durationInFrames = Math.max(1, Math.round(durationInSeconds * fps));

    const rawWords = alignment
      ? buildWordsFromAlignment(spokenText, alignment, fps)
      : undefined;
    if (rawWords && atempoFactor > 1.001) {
      for (const w of rawWords) {
        w.startFrame = Math.max(0, Math.round(w.startFrame / atempoFactor));
        w.endFrame = Math.max(1, Math.round(w.endFrame / atempoFactor));
      }
    }
    const words = rawWords
      ? rawWords.map((w) => ({
          ...w,
          word: restoreDisplayText(w.word, options.pronunciation),
        }))
      : undefined;

    return {
      audioPath: options.outputFilePath,
      durationInSeconds,
      durationInFrames,
      words,
    };
  }
}
