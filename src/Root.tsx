import React from "react";
import { Composition } from "remotion";
import { BreakingNewsTemplate } from "./templates/breaking-news";
import { ComebackTemplate } from "./templates/comeback";
import { ConcertTemplate } from "./templates/concert";
import { CompositionProps, TemplateType } from "./types";
import defaultStyleConfig from "../config/style.json";

const defaultProps: CompositionProps = {
  headline: "TWICE 新曲が世界チャート席巻！",
  template: "breaking-news",
  totalDurationInFrames: 510,
  styleConfig: defaultStyleConfig as any,
  scenes: [
    {
      id: "hook",
      type: "hook",
      badge: "速報",
      title: "世界的大ヒット！",
      japaneseText: "なんとTWICEの新曲が、世界数十カ国のチャートで1位を独占しました！",
      koreanText: "트와이스의 신곡이 전 세계 수십 개국 차트 1위를 싹쓸이했습니다!",
      durationInFrames: 120,
      imagePrompt: "TWICE K-pop group stage performance, dynamic neon lights",
    },
    {
      id: "scene-1",
      type: "news",
      badge: "POINT 1",
      title: "歴代最高記録を更新",
      japaneseText: "公開からわずか24時間でミュージックビデオの再生回数が新記録を樹立！",
      koreanText: "공개 24시간 만에 뮤직비디오 조회수 신기록을 경신했습니다!",
      durationInFrames: 130,
      imagePrompt: "K-pop music video celebration golden trophy concept",
    },
    {
      id: "scene-2",
      type: "news",
      badge: "POINT 2",
      title: "ファン大歓喜の嵐",
      japaneseText: "日本のSNSでもトレンド1位になり、絶賛のコメントが殺到しています！",
      koreanText: "일본 SNS에서도 트렌드 1위에 오르며 찬사가 쏟아지고 있습니다!",
      durationInFrames: 130,
      imagePrompt: "Japanese fans celebrating with lightsticks at stadium",
    },
    {
      id: "ending",
      type: "ending",
      badge: "みんなの意見は？",
      title: "コメント欄で教えて！",
      japaneseText: "皆さんは今回の新曲どう思いましたか？コメント欄で熱い感想を教えてね！",
      koreanText: "여러분은 이번 신곡 어떻게 생각하시나요? 댓글로 알려주세요!",
      durationInFrames: 130,
      imagePrompt: "K-pop concert lights, pink bokeh stylish background",
    },
  ],
};

const TemplateRenderer: React.FC<CompositionProps> = (props) => {
  const template: TemplateType = props.template || "breaking-news";

  switch (template) {
    case "comeback":
      return <ComebackTemplate {...props} />;
    case "concert":
      return <ConcertTemplate {...props} />;
    case "breaking-news":
    default:
      return <BreakingNewsTemplate {...props} />;
  }
};

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition<any, CompositionProps>
        id="ShortsComposition"
        component={TemplateRenderer}
        durationInFrames={defaultProps.totalDurationInFrames}
        fps={defaultProps.styleConfig.video.fps}
        width={defaultProps.styleConfig.video.width}
        height={defaultProps.styleConfig.video.height}
        defaultProps={defaultProps}
        calculateMetadata={async ({ defaultProps: curProps }) => {
          const typedProps = curProps as CompositionProps;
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
    </>
  );
};
