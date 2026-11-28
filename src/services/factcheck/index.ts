import { FactCheckReport } from "../../types";
import { ILLMProvider } from "../../providers/llm";

export async function verifyNewsArticle(
  llmProvider: ILLMProvider,
  articleText: string,
  officialSourceUrl?: string
): Promise<FactCheckReport> {
  const result = await llmProvider.factCheck(articleText, officialSourceUrl);
  return {
    isVerified: result.isVerified,
    confidenceScore: result.confidenceScore,
    notes: result.notes,
    officialSource: officialSourceUrl || "Official Press Release",
    sourceUrl: officialSourceUrl,
    verifiedDate: new Date().toISOString().split("T")[0],
  };
}
