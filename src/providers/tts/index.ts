import { ITTSProvider, TTSOptions, TTSResult } from "./types";
import { ElevenLabsProvider } from "./ElevenLabsProvider";
import { OpenAITTSProvider } from "./OpenAITTSProvider";
import { EdgeTTSProvider } from "./EdgeTTSProvider";
import { MockTTSProvider } from "./MockTTSProvider";

/**
 * Wraps a primary TTS provider and degrades to a fallback when the primary
 * fails (e.g. ElevenLabs quota exhausted or plan limits), so a render never
 * dies just because the paid voice is unavailable.
 */
class FallbackTTSProvider implements ITTSProvider {
  name = "FallbackTTSProvider";
  constructor(
    private primary: ITTSProvider,
    private fallback: ITTSProvider
  ) {}

  async generateSpeech(text: string, options: TTSOptions): Promise<TTSResult> {
    try {
      return await this.primary.generateSpeech(text, options);
    } catch (err) {
      console.warn(
        `[TTS] ${this.primary.name} failed (${(err as Error).message}); falling back to ${this.fallback.name}`
      );
      return this.fallback.generateSpeech(text, options);
    }
  }
}

export * from "./types";
export * from "./ElevenLabsProvider";
export * from "./OpenAITTSProvider";
export * from "./EdgeTTSProvider";
export * from "./MockTTSProvider";

export function getTTSProvider(
  preferredProvider?: "elevenlabs" | "openai" | "mock" | "edge",
  forceMock = false
): ITTSProvider {
  // Free Edge TTS (no API key / no credits). Checked before forceMock so the
  // voice stays real even when the LLM side runs as a mock (e.g. the bundled
  // sample script with a live free voice).
  if (preferredProvider === "edge") {
    return new EdgeTTSProvider();
  }

  if (forceMock) {
    return new MockTTSProvider();
  }

  // If ElevenLabs key exists and requested or default.
  // Wrapped with an Edge fallback so quota/plan failures degrade to the
  // free voice instead of failing the whole render.
  if (process.env.ELEVENLABS_API_KEY && (preferredProvider === "elevenlabs" || !process.env.OPENAI_API_KEY)) {
    return new FallbackTTSProvider(new ElevenLabsProvider(), new EdgeTTSProvider());
  }

  // Use OpenAI real TTS if API key is configured
  if (process.env.OPENAI_API_KEY && preferredProvider !== "mock") {
    return new OpenAITTSProvider();
  }

  // Default fallback when no API key is provided
  return new MockTTSProvider();
}
