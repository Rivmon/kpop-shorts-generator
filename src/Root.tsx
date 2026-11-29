import React from "react";
import { Composition } from "remotion";
import { ConcertTemplate } from "./templates/Concert";
import { ComebackTemplate } from "./templates/Comeback";
import { BreakingNewsTemplate } from "./templates/BreakingNews";
import { RecordAchievementTemplate } from "./templates/RecordAchievement";
import { EntertainmentTemplate } from "./templates/Entertainment";
import { SeriousNewsTemplate } from "./templates/SeriousNews";
import { LongformTemplate } from "./templates/Longform";
import { CompositionProps, TemplateType } from "./types";
import defaultStyleConfig from "../config/style.json";

const defaultProps: CompositionProps = {
  headline: "BLACKPINK、東京ドームで伝説のアンコール公演決定！",
  template: "concert",
  totalDurationInFrames: 630, // ~21 seconds at 30fps
  styleConfig: defaultStyleConfig as any,
  scenes: [
    {
      id: "hook",
      type: "hook",
      badge: "速報",
      title: "え、待って！",
      japaneseText: "え、待って！BLACKPINKがついに東京ドーム追加公演を発表したよ！",
      koreanText: "잠깐만요! 블랙핑크가 드디어 도쿄돔 추가 공연을 발표했습니다!",
      durationInFrames: 120,
      imagePrompt: "K-pop girl group stage performance, dynamic neon lights",
    },
    {
      id: "scene-1",
      type: "news",
      badge: "TOUR DATES",
      title: "3Days 開催！",
      japaneseText: "なんと今秋、3日間にわたって15万人規模の超大型ステージが開催決定！",
      koreanText: "무려 올가을, 3일 동안 15만 명 규모의 초대형 무대가 펼쳐집니다!",
      durationInFrames: 135,
      imagePrompt: "Tokyo dome illuminated with pink lightsticks",
    },
    {
      id: "scene-2",
      type: "news",
      badge: "TICKET INFO",
      title: "争奪戦必至！",
      japaneseText: "ファンクラブ先行受付は来週金曜日からスタート！これは見逃せない！",
      koreanText: "팬클럽 선예매는 다음 주 금요일부터 시작! 이건 절대 놓칠 수 없죠!",
      durationInFrames: 135,
      imagePrompt: "Holographic concert ticket interface neon numbers",
    },
    {
      id: "scene-3",
      type: "highlight",
      badge: "SPECIAL STAGE",
      title: "新曲初披露！？",
      japaneseText: "メンバーの未公開ソロステージも用意されているという噂で期待値MAX！",
      koreanText: "멤버들의 미공개 솔로 무대도 준비되어 있다는 소식에 기대감 폭발!",
      durationInFrames: 120,
      imagePrompt: "Sparkling silver Y2K chrome stage decorations",
    },
    {
      id: "ending",
      type: "ending",
      badge: "みんなの意見は？",
      title: "参戦する人はコメント！",
      japaneseText: "みんなはどの日に参戦したい？コメント欄で教えてね！チャンネル登録もよろしく！",
      koreanText: "여러분은 며칠 차에 가고 싶으신가요? 댓글로 남겨주세요!",
      durationInFrames: 120,
      imagePrompt: "K-pop concert lights pink bokeh stylish background",
    },
  ],
};

const TemplateRenderer: React.FC<CompositionProps> = (props) => {
  const template: TemplateType = props.template || "concert";

  switch (template) {
    case "concert":
      return <ConcertTemplate {...props} />;
    case "comeback":
      return <ComebackTemplate {...props} />;
    case "breaking-news":
      return <BreakingNewsTemplate {...props} />;
    case "record-achievement":
      return <RecordAchievementTemplate {...props} />;
    case "entertainment":
      return <EntertainmentTemplate {...props} />;
    case "serious-news":
      return <SeriousNewsTemplate {...props} />;
    default:
      return <ConcertTemplate {...props} />;
  }
};

let activeProps: CompositionProps = defaultProps;
try {
  // Attempt to load generated composition data if available
  const generatedData = require("../temp/composition-data.json");
  if (generatedData && generatedData.scenes && generatedData.scenes.length > 0) {
    activeProps = generatedData;
  }
} catch {
  // Fallback to defaultProps
}

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition<any, CompositionProps>
        id="ShortsComposition"
        component={TemplateRenderer}
        durationInFrames={activeProps.totalDurationInFrames || 630}
        fps={activeProps.styleConfig?.video?.fps || 30}
        width={activeProps.styleConfig?.video?.width || 1080}
        height={activeProps.styleConfig?.video?.height || 1920}
        defaultProps={activeProps}
        calculateMetadata={async ({ defaultProps: curProps }: { defaultProps: any }) => {
          const typedProps = (curProps || activeProps) as CompositionProps;
          const totalFrames = (typedProps.scenes || []).reduce(
            (acc: number, s: any) => acc + (s.durationInFrames || 120),
            0
          );
          return {
            durationInFrames: Math.max(totalFrames, 30),
            fps: typedProps.styleConfig.video.fps,
            width: typedProps.styleConfig.video.width,
            height: typedProps.styleConfig.video.height,
            props: {
              ...typedProps,
              totalDurationInFrames: totalFrames,
            },
          };
        }}
      />

      <Composition<any, CompositionProps>
        id="LongformComposition"
        component={LongformTemplate}
        durationInFrames={activeProps.totalDurationInFrames || 630}
        fps={activeProps.styleConfig?.video?.fps || 30}
        width={1920}
        height={1080}
        defaultProps={{
          ...activeProps,
          format: "longform",
          styleConfig: {
            ...activeProps.styleConfig,
            video: {
              ...activeProps.styleConfig.video,
              width: 1920,
              height: 1080,
            },
          },
        }}
        calculateMetadata={async ({ defaultProps: curProps }: { defaultProps: any }) => {
          const typedProps = (curProps || activeProps) as CompositionProps;
          const totalFrames = (typedProps.scenes || []).reduce(
            (acc: number, s: any) => acc + (s.durationInFrames || 120),
            0
          );
          return {
            durationInFrames: Math.max(totalFrames, 30),
            fps: typedProps.styleConfig?.video?.fps || 30,
            width: 1920,
            height: 1080,
            props: {
              ...typedProps,
              totalDurationInFrames: totalFrames,
            },
          };
        }}
      />
    </>
  );
};
