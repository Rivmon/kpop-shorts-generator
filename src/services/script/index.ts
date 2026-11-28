import { ILLMProvider, LLMAnalysisOptions } from "../../providers/llm";
import { ShortsScript, TemplateType } from "../../types";

export async function createShortsScript(
  llmProvider: ILLMProvider,
  options: LLMAnalysisOptions
): Promise<ShortsScript> {
  const script = await llmProvider.generateScript(options);

  // Fallback template normalization
  const validTemplates: TemplateType[] = [
    "concert",
    "comeback",
    "breaking-news",
    "record-achievement",
    "entertainment",
    "serious-news",
  ];

  if (!validTemplates.includes(script.template)) {
    script.template = options.templateHint || "concert";
  }

  return script;
}
