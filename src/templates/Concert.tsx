import React from "react";
import { Audio, Series, staticFile } from "remotion";
import { CompositionProps, SceneScript } from "../types";
import { Hook } from "../components/Hook";
import { NewsScene } from "../components/NewsScene";
import { Ending } from "../components/Ending";
import { MotionBackground } from "../components/MotionBackground";

function getDuckedBgmVolume(
  currentFrame: number,
  scenes: SceneScript[],
  normalVol = 0.10,
  duckedVol = 0.02
): number {
  let frameOffset = 0;
  for (const scene of scenes) {
    const duration = scene.durationInFrames || 120;
    if (scene.audioPath && currentFrame >= frameOffset && currentFrame < frameOffset + duration - 10) {
      return duckedVol;
    }
    frameOffset += duration;
  }
  return normalVol;
}

export const ConcertTemplate: React.FC<CompositionProps> = ({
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
      primary: "#8B5CF6", // Electric Purple (K-pop Concert)
      secondary: "#EC4899", // Vivid Pink
      accent: "#22D3EE", // Cyan Hologram
      background: "#09090B",
    },
  };

  const bgmSource = bgmAudio || (themedStyle.audio?.bgmEnabled ? themedStyle.audio.bgmFile : undefined);
  const normalVol = themedStyle.audio?.bgmVolume ?? 0.18;
  const duckVol = themedStyle.audio?.duckingVolume ?? 0.04;

  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        backgroundColor: themedStyle.colors.background,
        position: "relative",
        overflow: "hidden",
      }}
    >
      <MotionBackground
        primaryColor={themedStyle.colors.primary}
        secondaryColor={themedStyle.colors.secondary}
        accentColor={themedStyle.colors.accent}
        mode="concert"
      />

      {bgmSource && (
        <Audio
          src={bgmSource.startsWith("http") || bgmSource.startsWith("/") ? bgmSource : staticFile(bgmSource)}
          volume={(f) => getDuckedBgmVolume(f, scenes, normalVol, duckVol)}
        />
      )}

      {themedStyle.watermark?.enabled && (
        <div
          style={{
            position: "absolute",
            top: 40,
            right: 40,
            zIndex: 100,
            display: "flex",
            alignItems: "center",
            gap: 10,
            padding: "8px 18px",
            background: "rgba(9, 9, 11, 0.7)",
            borderRadius: 999,
            border: "1px solid rgba(139, 92, 246, 0.4)",
            backdropFilter: "blur(12px)",
          }}
        >
          <span style={{ fontSize: 18, color: themedStyle.colors.secondary }}>●</span>
          <span
            style={{
              fontSize: 20,
              fontWeight: 900,
              color: "#FFFFFF",
              letterSpacing: "0.1em",
            }}
          >
            {themedStyle.watermark.text || "K-POP LIVE CONCERT"}
          </span>
        </div>
      )}

      <Series>
        {hookScene && (
          <Series.Sequence durationInFrames={hookScene.durationInFrames || 120}>
            <Hook
              scene={hookScene}
              headline={headline}
              styleConfig={themedStyle}
            />
          </Series.Sequence>
        )}

        {bodyScenes.map((scene, idx) => (
          <Series.Sequence
            key={scene.id}
            durationInFrames={scene.durationInFrames || 135}
          >
            <NewsScene
              scene={scene}
              styleConfig={themedStyle}
              index={idx}
            />
          </Series.Sequence>
        ))}

        {endingScene && (
          <Series.Sequence durationInFrames={endingScene.durationInFrames || 120}>
            <Ending
              scene={endingScene}
              styleConfig={themedStyle}
            />
          </Series.Sequence>
        )}
      </Series>
    </div>
  );
};
