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
