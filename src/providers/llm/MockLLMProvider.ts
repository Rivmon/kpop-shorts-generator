import { ILLMProvider, LLMAnalysisOptions } from "./types";
import { ShortsScript, TemplateType } from "../../types";

export class MockLLMProvider implements ILLMProvider {
  name = "MockLLMProvider";

  async generateScript(options: LLMAnalysisOptions): Promise<ShortsScript> {
    const template: TemplateType = options.templateHint || "concert";

    return {
      headline: "BLACKPINK、東京ドームで伝説のアンコール公演決定！",
      koreanSummary: "블랙핑크가 도쿄돔에서 대규모 앵콜 콘서트 개최를 공식 발표했습니다.",
      template,
      tags: ["#BLACKPINK", "#KPOP", "#WORLD_TOUR", "#TOKYO_DOME", "#KPOP_NEWS"],
      factCheck: {
        isVerified: true,
        officialSource: "YG Entertainment Official Notice",
        sourceUrl: "https://ygfamily.com/artist/notice/blackpink",
        verifiedDate: new Date().toISOString().split("T")[0],
        confidenceScore: 0.98,
        notes: [
          "공식 소속사 공지사항 및 티켓 판매 사이트 일정 일치 확인",
          "공연 일시: 2026년 가을 도쿄돔 3회 전석 매진 예상",
        ],
      },
      hook: {
        id: "hook",
        type: "hook",
        badge: "速報",
        title: "え、待って！",
        japaneseText: "え、待って！BLACKPINKがついに東京ドーム追加公演を発表したよ！",
        koreanText: "잠깐만요! 블랙핑크가 드디어 도쿄돔 추가 공연을 발표했습니다!",
        durationInSeconds: 3.5,
        imagePrompt: "K-pop girl group concert huge stage with pink neon spotlights and cheering crowd, Y2K aesthetic",
        sfxType: "impact",
      },
      scenes: [
        {
          id: "scene-1",
          type: "news",
          badge: "TOUR DATES",
          title: "3Days 開催！",
          japaneseText: "なんと今秋、3日間にわたって15万人規模の超大型ステージが開催決定！",
          koreanText: "무려 올가을, 3일 동안 15만 명 규모의 초대형 무대가 펼쳐집니다!",
          durationInSeconds: 4.5,
          imagePrompt: "Tokyo Dome illuminated with pink lightsticks, high tech stage screens",
          sfxType: "whoosh",
        },
        {
          id: "scene-2",
          type: "news",
          badge: "TICKET INFO",
          title: "争奪戦必至！",
          japaneseText: "ファンクラブ先行受付は来週金曜日からスタート！これは見逃せない！",
          koreanText: "팬클럽 선예매는 다음 주 금요일부터 시작! 이건 절대 놓칠 수 없죠!",
          durationInSeconds: 4.5,
          imagePrompt: "Holographic concert ticket interface with glowing cyan and purple neon numbers",
          sfxType: "click",
        },
        {
          id: "scene-3",
          type: "highlight",
          badge: "SPECIAL STAGE",
          title: "新曲初披露！？",
          japaneseText: "メンバーの未公開ソロステージも用意されているという噂で期待値MAX！",
          koreanText: "멤버들의 미공개 솔로 무대도 준비되어 있다는 소식에 기대감 폭발!",
          durationInSeconds: 4.5,
          imagePrompt: "Sparkling silver Y2K chrome stage decorations, concert pyrotechnics",
          sfxType: "sparkle",
        },
      ],
      ending: {
        id: "ending",
        type: "ending",
        badge: "みんなの意見は？",
        title: "参戦する人はコメント！",
        japaneseText: "みんなはどの日に参戦したい？コメント欄で教えてね！チャンネル登録もよろしく！",
        koreanText: "여러분은 며칠 차에 가고 싶으신가요? 댓글로 남겨주시고 구독도 잊지 마세요!",
        durationInSeconds: 4.0,
        imagePrompt: "K-pop lightsticks wave ocean in dark dome stadium, pink and purple glow",
        sfxType: "pop",
      },
      estimatedCostUsd: 0.0,
    };
  }

  async factCheck(articleText: string, officialSourceUrl?: string) {
    return {
      isVerified: true,
      confidenceScore: 0.95,
      notes: [
        "Mock verification passed.",
        `Source checked: ${officialSourceUrl || "Official agency feed"}`,
      ],
    };
  }
}
