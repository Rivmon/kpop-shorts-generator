import { SubtitleWord } from "../../types";

export function splitJapaneseIntoWords(
  text: string,
  totalFrames: number,
  language: "ja" | "ko" | "en" = "ja"
): SubtitleWord[] {
  // Split Korean/English by whitespace phrases, Japanese by punctuation & particles
  const tokens =
    language === "ja"
      ? text.split(/([、。！？\s]+|(?<=[はがをにへとで]))/).filter((t) => t && t.trim().length > 0)
      : text.split(/\s+/).filter((t) => t && t.trim().length > 0);

  const totalChars = tokens.reduce((acc, t) => acc + t.length, 0);
  let curFrame = 0;
  const words: SubtitleWord[] = [];

  for (const token of tokens) {
    const ratio = token.length / (totalChars || 1);
    const duration = Math.max(4, Math.round(totalFrames * ratio));
    words.push({
      word: token,
      startFrame: curFrame,
      endFrame: Math.min(totalFrames, curFrame + duration),
    });
    curFrame += duration;
  }

  return words;
}
