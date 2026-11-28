import { ITTSProvider } from "./types";
import { ElevenLabsProvider } from "./ElevenLabsProvider";
import { OpenAITTSProvider } from "./OpenAITTSProvider";
import { MockTTSProvider } from "./MockTTSProvider";

export * from "./types";
export * from "./ElevenLabsProvider";
export * from "./OpenAITTSProvider";
export * from "./MockTTSProvider";

export function getTTSProvider(
  preferredProvider?: "elevenlabs" | "openai" | "mock",
  forceMock = false
): ITTSProvider {
  if (forceMock) {
    return new MockTTSProvider();
  }

  // If ElevenLabs key exists and requested or default
  if (process.env.ELEVENLABS_API_KEY && (preferredProvider === "elevenlabs" || !process.env.OPENAI_API_KEY)) {
    return new ElevenLabsProvider();
  }

  // Use OpenAI real TTS if API key is configured
  if (process.env.OPENAI_API_KEY && preferredProvider !== "mock") {
    return new OpenAITTSProvider();
  }

  // Default fallback when no API key is provided
  return new MockTTSProvider();
}
