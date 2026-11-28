import React from "react";
import { Audio, Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { SceneScript, StyleConfig } from "../types";
import { AnimatedCaption } from "./AnimatedCaption";

interface NewsSceneProps {
  scene: SceneScript;
  styleConfig: StyleConfig;
  index: number;
}

const resolveSrc = (src?: string) => {
  if (!src) return "";
  if (src.startsWith("http://") || src.startsWith("https://") || src.startsWith("data:")) return src;
  return staticFile(src.replace(/^\//, ""));
};

export const NewsScene: React.FC<NewsSceneProps> = ({ scene, styleConfig, index }) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const { colors } = styleConfig;

  // Alternate pan direction based on scene index
  const panX = interpolate(
    frame,
    [0, durationInFrames],
    index % 2 === 0 ? [-20, 20] : [20, -20],
    { extrapolateRight: "clamp" }
  );

  const zoom = interpolate(frame, [0, durationInFrames], [1.05, 1.18], {
    extrapolateRight: "clamp",
  });

  const badgeEnter = spring({
    frame,
    fps,
    config: { damping: 12 },
  });

  return (
    <div
      style={{
        flex: 1,
        position: "relative",
        width: "100%",
        height: "100%",
        overflow: "hidden",
        backgroundColor: colors.background,
      }}
    >
      {/* Background Visual */}
      {scene.imagePath && (
        <div
          style={{
            position: "absolute",
            inset: "-5%",
            width: "110%",
            height: "110%",
            transform: `scale(${zoom}) translate(${panX}px, 0px)`,
            transformOrigin: "center center",
          }}
        >
          <Img
            src={resolveSrc(scene.imagePath)}
            style={{
              width: "100%",
              height: "100%",
              objectFit: "cover",
            }}
          />
          <div
            style={{
              position: "absolute",
              inset: 0,
              background:
                "linear-gradient(180deg, rgba(0,0,0,0.65) 0%, rgba(0,0,0,0.1) 40%, rgba(0,0,0,0.9) 100%)",
            }}
          />
        </div>
      )}

      {/* Top Header Card */}
      <div
        style={{
          position: "absolute",
          top: 90,
          left: 40,
          right: 40,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          gap: 16,
          zIndex: 40,
          transform: `scale(${badgeEnter})`,
        }}
      >
        <span
          style={{
            background: colors.primary,
            color: "#FFF",
            padding: "8px 20px",
            borderRadius: 8,
            fontSize: 24,
            fontWeight: 900,
            boxShadow: `0 0 20px ${colors.primary}`,
          }}
        >
          {scene.badge || `POINT ${index + 1}`}
        </span>
        {scene.title && (
          <span
            style={{
              background: colors.surface,
              backdropFilter: "blur(10px)",
              color: colors.text,
              padding: "8px 22px",
              borderRadius: 8,
              fontSize: 26,
              fontWeight: 800,
              border: "1px solid rgba(255,255,255,0.2)",
            }}
          >
            {scene.title}
          </span>
        )}
      </div>

      {/* Captions */}
      <AnimatedCaption
        text={scene.japaneseText}
        words={scene.words}
        styleConfig={styleConfig}
      />

      {/* Voice Audio & SFX */}
      {scene.audioPath && <Audio src={resolveSrc(scene.audioPath)} volume={styleConfig.audio?.ttsVolume ?? 1.0} />}
      {scene.sfxPath && <Audio src={resolveSrc(scene.sfxPath)} volume={styleConfig.audio?.sfxVolume ?? 0.5} />}
    </div>
  );
};
