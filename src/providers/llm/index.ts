import { ILLMProvider } from "./types";
import { OpenAIProvider } from "./OpenAIProvider";
import { MockLLMProvider } from "./MockLLMProvider";

export * from "./types";
export * from "./OpenAIProvider";
export * from "./MockLLMProvider";

export function getLLMProvider(forceMock = false): ILLMProvider {
  if (forceMock || !process.env.OPENAI_API_KEY) {
    return new MockLLMProvider();
  }
  return new OpenAIProvider();
}
