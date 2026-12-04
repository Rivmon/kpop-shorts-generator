export type VideoFormat = "shorts" | "longform";

export type TemplateType =
  | "concert"
  | "comeback"
  | "breaking-news"
  | "record-achievement"
  | "entertainment"
  | "serious-news";

export interface SubtitleWord {
  word: string;
  startFrame: number;
  endFrame: number;
}

export interface ChartItem {
  label: string;
  value: number;
  displayValue?: string;
  color?: string;
}

export interface ChartData {
  title?: string;
  unit?: string;
  highlightIndex?: number;
  items: ChartItem[];
}

export interface TableData {
  title?: string;
  headers: string[];
  rows: string[][];
  highlightCol?: number;
}

export interface SceneScript {
  id: string;
  type: "hook" | "news" | "highlight" | "ending" | "chapter" | "chart" | "split" | "table";
  title?: string;
  badge?: string;
  japaneseText: string;
  /** Optional language-neutral alias; if set, used when japaneseText is empty */
  narration?: string;
  koreanText?: string;
  durationInSeconds?: number;
  durationInFrames?: number;
  imagePrompt: string;
  /** Per-scene photo search override (useful in longform multi-topic videos) */
  imageQuery?: string;
  /** Multiple queries for split-screen scenes */
  imageQueries?: string[];
  imagePath?: string;
  imagePaths?: string[];
  audioPath?: string;
  sfxPath?: string;
  sfxType?: "pop" | "whoosh" | "impact" | "bass-hit" | "click" | "sparkle";
  words?: SubtitleWord[];
  chartData?: ChartData;
  tableData?: TableData;
  splitLabels?: string[];
  callout?: string;
}

export interface FactCheckReport {
  isVerified: boolean;
  officialSource?: string;
  sourceUrl?: string;
  verifiedDate?: string;
  confidenceScore: number;
  notes: string[];
}

export interface ShortsScript {
  headline: string;
  koreanSummary: string;
  template: TemplateType;
  format?: VideoFormat;
  language?: "ja" | "ko" | "en";
  /** Latin-script artist name used for photo search (e.g. "IU", "BLACKPINK").
   *  The headline keeps the official Japanese rendering (e.g. アイユ、…). */
  artist?: string;
  hook: SceneScript;
  scenes: SceneScript[];
  ending: SceneScript;
  factCheck?: FactCheckReport;
  tags?: string[];
  estimatedCostUsd?: number;
}

export interface VoiceConfig {
  provider: "elevenlabs" | "openai" | "mock" | "edge";
  fallbackProvider?: "elevenlabs" | "openai" | "mock" | "edge";
  speakingRate: number;
  /** Display text -> spoken reading overrides for TTS only (captions keep the display text). */
  pronunciation?: Record<string, string>;
  edge?: {
    voice: string;
  };
  elevenlabs: {
    voiceId: string;
    /** Voices alternated per video (state: config/voice-state.json). Takes precedence over voiceId when present. */
    rotation?: { name: string; voiceId: string }[];
    /** Manual fallback only; not part of the rotation. */
    reserveVoiceId?: string;
    modelId: string;
    voiceSettings: {
      stability: number;
      similarity_boost: number;
      style: number;
      use_speaker_boost: boolean;
      /** ElevenLabs API speed (capped at 1.2); higher effective speeds come from speakingRate + atempo post-processing. */
      speed?: number;
    };
  };
  openai: {
    model: string;
    voice: "alloy" | "echo" | "fable" | "onyx" | "nova" | "shimmer";
    speed: number;
  };
}

export interface StyleConfig {
  defaultTemplate: TemplateType;
  video: {
    fps: number;
    width: number;
    height: number;
    defaultDurationInSeconds: number;
  };
  colors: {
    primary: string; // #8B5CF6 Purple
    secondary: string; // #EC4899 Pink
    accent: string; // #22D3EE Cyan
    background: string; // #09090B Black
    surface: string;
    text: string; // #FFFFFF White
    subtext: string;
    warning: string;
  };
  caption: {
    fontFamily: string;
    fontSize: number;
    fontWeight: string;
    strokeColor: string;
    strokeWidth: number;
    highlightColor: string;
    positionBottomPercent: number;
    animation: "pop" | "fade" | "bounce" | "karaoke";
    maxLines: number;
  };
  audio: {
    bgmEnabled: boolean;
    bgmFile: string;
    bgmVolume: number; // e.g. 0.15 (-18dB)
    duckingVolume: number; // Volume when TTS is speaking, e.g. 0.05 (-26dB)
    ttsVolume: number; // e.g. 1.0
    sfxVolume: number; // e.g. 0.5
  };
  watermark: {
    enabled: boolean;
    text: string;
    position: "top-right" | "top-left" | "bottom-right";
  };
}

export interface CompositionProps {
  [key: string]: unknown;
  headline: string;
  template: TemplateType;
  format?: VideoFormat;
  language?: "ja" | "ko" | "en";
  scenes: SceneScript[];
  bgmAudio?: string;
  styleConfig: StyleConfig;
  totalDurationInFrames: number;
}
