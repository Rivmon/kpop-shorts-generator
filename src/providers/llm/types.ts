import { ShortsScript, TemplateType } from "../../types";

export interface LLMAnalysisOptions {
  articleText?: string;
  url?: string;
  templateHint?: TemplateType;
}

export interface ILLMProvider {
  name: string;
  generateScript(options: LLMAnalysisOptions): Promise<ShortsScript>;
  factCheck(articleText: string, officialSourceUrl?: string): Promise<{
    isVerified: boolean;
    confidenceScore: number;
    notes: string[];
  }>;
}
