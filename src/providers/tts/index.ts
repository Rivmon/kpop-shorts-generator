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
  if (forceMock || preferredProvider === "mock") {
    return new MockTTSProvider();
  }

  if (preferredProvider === "elevenlabs" && process.env.ELEVENLABS_API_KEY) {
    return new ElevenLabsProvider();
  }

  if (process.env.OPENAI_API_KEY) {
    return new OpenAITTSProvider();
  }

  // Default fallback when no API key is provided
  return new MockTTSProvider();
}
