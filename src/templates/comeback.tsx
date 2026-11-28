import React from "react";
import { Audio, Series, staticFile } from "remotion";
import { CompositionProps } from "../types";
import { Hook } from "../components/Hook";
import { NewsScene } from "../components/NewsScene";
import { Ending } from "../components/Ending";

export const ComebackTemplate: React.FC<CompositionProps> = ({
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
      primary: "#FF1493", // Hot Pink
      secondary: "#00F0FF", // Cyan Accent
    },
  };

  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        backgroundColor: "#0D0814",
        position: "relative",
      }}
    >
      {/* Background Music */}
      {themedStyle.bgm.enabled && bgmAudio && (
        <Audio
          src={bgmAudio.startsWith("http") ? bgmAudio : staticFile(bgmAudio)}
          volume={themedStyle.bgm.volume}
        />
      )}

      {/* Watermark */}
      {themedStyle.watermark.enabled && (
        <div
          style={{
            position: "absolute",
            top: 28,
            right: 32,
            zIndex: 100,
            fontSize: 22,
            fontWeight: 900,
            color: "rgba(255, 255, 255, 0.7)",
            letterSpacing: "0.12em",
            textShadow: "0 2px 8px rgba(0,0,0,0.8)",
          }}
        >
          ✨ {themedStyle.watermark.text}
        </div>
      )}

      {/* Sequential Scenes */}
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
            durationInFrames={scene.durationInFrames || 150}
          >
            <NewsScene
              scene={scene}
              styleConfig={themedStyle}
              index={idx}
            />
          </Series.Sequence>
        ))}

        {endingScene && (
          <Series.Sequence durationInFrames={endingScene.durationInFrames || 150}>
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
