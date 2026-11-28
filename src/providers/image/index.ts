import { IImageProvider } from "./types";
import { OpenAIImageProvider } from "./OpenAIImageProvider";
import { PhotoProvider } from "./PhotoProvider";
import { MockImageProvider } from "./MockImageProvider";

export * from "./types";
export * from "./OpenAIImageProvider";
export * from "./PhotoProvider";
export * from "./MockImageProvider";

export function getImageProvider(forceMock = false): IImageProvider {
  // Note: cmd's `set VAR=value && ...` keeps a trailing space in the value,
  // so always trim before comparing.
  const imageProvider = (process.env.IMAGE_PROVIDER || "").trim();
  // Explicit photo mode wins over mock so sample/offline-script runs can
  // still show real artist photos.
  if (imageProvider === "photo") {
    return new PhotoProvider();
  }
  if (forceMock) {
    return new MockImageProvider();
  }
  // DALL-E only when explicitly requested (it costs credits per image).
  if (imageProvider === "openai" && process.env.OPENAI_API_KEY) {
    return new OpenAIImageProvider();
  }
  // Default: real freely-licensed photos from Wikimedia Commons (free),
  // with an automatic procedural fallback when no photo is found.
  return new PhotoProvider();
}
