import { IImageProvider } from "./types";
import { OpenAIImageProvider } from "./OpenAIImageProvider";
import { MockImageProvider } from "./MockImageProvider";

export * from "./types";
export * from "./OpenAIImageProvider";
export * from "./MockImageProvider";

export function getImageProvider(forceMock = false): IImageProvider {
  if (forceMock || !process.env.OPENAI_API_KEY) {
    return new MockImageProvider();
  }
  return new OpenAIImageProvider();
}
