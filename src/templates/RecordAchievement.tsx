import React from "react";
import { Audio, Series, staticFile } from "remotion";
import { CompositionProps } from "../types";
import { Hook } from "../components/Hook";
import { NewsScene } from "../components/NewsScene";
import { Ending } from "../components/Ending";
import { MotionBackground } from "../components/MotionBackground";

export const RecordAchievementTemplate: React.FC<CompositionProps> = ({
  headline,
  scenes,
  bgmAudio,
  styleConfig,
}) => {
  const hookScene = scenes.find((s) => s.type === "hook") || scenes[0];
  const bodyScenes = scenes.filter((s) => s.type === "news" || s.type === "highlight");
  const endingScene = scenes.find((s) => s.type === "ending") || scenes[scenes.length - 1];

  const themedStyle = {
    ...styleConfig,
    colors: {
      ...styleConfig.colors,
      primary: "#EAB308", // Trophy Gold
      secondary: "#10B981", // Emerald Crown
      accent: "#8B5CF6", // Royal Purple
      background: "#09090B",
    },
  };

  const bgmSource = bgmAudio || (themedStyle.audio?.bgmEnabled ? themedStyle.audio.bgmFile : undefined);

  return (
    <div style={{ width: "100%", height: "100%", backgroundColor: "#09090B", position: "relative" }}>
      <MotionBackground
        primaryColor={themedStyle.colors.primary}
        secondaryColor={themedStyle.colors.secondary}
        accentColor={themedStyle.colors.accent}
        mode="concert"
      />
      {bgmSource && (
        <Audio
          src={bgmSource.startsWith("http") || bgmSource.startsWith("/") ? bgmSource : staticFile(bgmSource)}
          volume={themedStyle.audio?.bgmVolume ?? 0.16}
        />
      )}
      <Series>
        {hookScene && (
          <Series.Sequence durationInFrames={hookScene.durationInFrames || 120}>
            <Hook scene={hookScene} headline={headline} styleConfig={themedStyle} />
          </Series.Sequence>
        )}
        {bodyScenes.map((scene, idx) => (
          <Series.Sequence key={scene.id} durationInFrames={scene.durationInFrames || 135}>
            <NewsScene scene={scene} styleConfig={themedStyle} index={idx} />
          </Series.Sequence>
        ))}
        {endingScene && (
          <Series.Sequence durationInFrames={endingScene.durationInFrames || 120}>
            <Ending scene={endingScene} styleConfig={themedStyle} />
          </Series.Sequence>
        )}
      </Series>
    </div>
  );
};
