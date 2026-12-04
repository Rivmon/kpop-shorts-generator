import fs from "fs";
import path from "path";
import dotenv from "dotenv";
import { VoiceConfig, StyleConfig } from "../types";

dotenv.config();

const ROOT_DIR = path.resolve(__dirname, "../../");

export function loadVoiceConfig(): VoiceConfig {
  const filePath = path.join(ROOT_DIR, "config/voice.json");
  if (fs.existsSync(filePath)) {
    const data = JSON.parse(fs.readFileSync(filePath, "utf-8"));
    if (process.env.ELEVENLABS_VOICE_ID) {
      data.elevenlabs.voiceId = process.env.ELEVENLABS_VOICE_ID;
    }
    return data;
  }
  throw new Error(`Voice config not found at ${filePath}`);
}

export function loadStyleConfig(): StyleConfig {
  const filePath = path.join(ROOT_DIR, "config/style.json");
  if (fs.existsSync(filePath)) {
    return JSON.parse(fs.readFileSync(filePath, "utf-8"));
  }
  throw new Error(`Style config not found at ${filePath}`);
}

export interface VoiceRotationState {
  nextIndex: number;
  lastVoiceId: string | null;
  lastVoiceName: string | null;
  updatedAt: string | null;
}

const VOICE_STATE_PATH = path.join(ROOT_DIR, "config/voice-state.json");

export function loadVoiceRotationState(): VoiceRotationState {
  try {
    if (fs.existsSync(VOICE_STATE_PATH)) {
      const data = JSON.parse(fs.readFileSync(VOICE_STATE_PATH, "utf-8"));
      return {
        nextIndex: Number.isFinite(data.nextIndex) ? data.nextIndex : 0,
        lastVoiceId: data.lastVoiceId ?? null,
        lastVoiceName: data.lastVoiceName ?? null,
        updatedAt: data.updatedAt ?? null,
      };
    }
  } catch {
    // A corrupt state file must never break a render; fall back to defaults.
  }
  return { nextIndex: 0, lastVoiceId: null, lastVoiceName: null, updatedAt: null };
}

/**
 * Returns the rotation voice for the next video without advancing the state.
 * Rotation is per video (one generate run = one voice, longform included),
 * and the order persists across runs via config/voice-state.json.
 */
export function peekRotationVoice(
  config: VoiceConfig
): { name: string; voiceId: string; index: number } | null {
  const rotation = config.elevenlabs?.rotation;
  if (!rotation || rotation.length === 0) return null;
  const state = loadVoiceRotationState();
  const index =
    ((state.nextIndex % rotation.length) + rotation.length) % rotation.length;
  const entry = rotation[index];
  return { name: entry.name, voiceId: entry.voiceId, index };
}

/** Advances the rotation state after a video actually used the peeked voice. */
export function commitRotationVoice(config: VoiceConfig, usedIndex: number): void {
  const rotation = config.elevenlabs?.rotation;
  if (!rotation || rotation.length === 0) return;
  const entry = rotation[usedIndex % rotation.length];
  const state: VoiceRotationState = {
    nextIndex: usedIndex + 1,
    lastVoiceId: entry?.voiceId ?? null,
    lastVoiceName: entry?.name ?? null,
    updatedAt: new Date().toISOString(),
  };
  fs.writeFileSync(VOICE_STATE_PATH, JSON.stringify(state, null, 2) + "\n", "utf-8");
}
