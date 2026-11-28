export type TemplateType = "breaking-news" | "comeback" | "concert";

export interface SceneScript {
  id: string;
  type: "hook" | "news" | "highlight" | "ending";
  title?: string;
  badge?: string;
  japaneseText: string;
  koreanText?: string;
  durationInSeconds?: number;
  durationInFrames?: number;
  imagePrompt: string;
  imagePath?: string;
  audioPath?: string;
}

export interface ShortsScript {
  headline: string;
  koreanSummary: string;
  template: TemplateType;
  hook: SceneScript;
  scenes: SceneScript[];
  ending: SceneScript;
}

export interface VoiceConfig {
  provider: "elevenlabs" | "openai";
  fallbackProvider?: "elevenlabs" | "openai";
  elevenlabs: {
    voiceId: string;
    modelId: string;
    voiceSettings: {
      stability: number;
      similarity_boost: number;
      style: number;
      use_speaker_boost: boolean;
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
  };
  colors: {
    primary: string;
    secondary: string;
    accent: string;
    background: string;
    cardBackground: string;
    text: string;
    subtext: string;
  };
  caption: {
    fontFamily: string;
    fontSize: number;
    fontWeight: string;
    strokeColor: string;
    strokeWidth: number;
    highlightColor: string;
    positionBottomPercent: number;
    animation: "pop" | "fade" | "bounce";
  };
  bgm: {
    enabled: boolean;
    file: string;
    volume: number;
    fadeInFrames: number;
    fadeOutFrames: number;
  };
  watermark: {
    enabled: boolean;
    text: string;
    position: string;
  };
}

export interface CompositionProps {
  [key: string]: unknown;
  headline: string;
  template: TemplateType;
  scenes: SceneScript[];
  bgmAudio?: string;
  styleConfig: StyleConfig;
  totalDurationInFrames: number;
}
