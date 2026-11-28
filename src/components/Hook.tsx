import React from "react";
import { Audio, Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { SceneScript, StyleConfig } from "../types";
import { AnimatedCaption } from "./AnimatedCaption";

interface HookProps {
  scene: SceneScript;
  headline: string;
  styleConfig: StyleConfig;
}

const resolveSrc = (src?: string) => {
  if (!src) return "";
  if (src.startsWith("http://") || src.startsWith("https://") || src.startsWith("data:")) return src;
  return staticFile(src.replace(/^\//, ""));
};

export const Hook: React.FC<HookProps> = ({ scene, headline, styleConfig }) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const { colors } = styleConfig;

  // Ken Burns zoom effect
  const zoom = interpolate(frame, [0, durationInFrames], [1, 1.15], {
    extrapolateRight: "clamp",
  });

  const titleScale = spring({
    frame,
    fps,
    config: { damping: 10, mass: 0.6 },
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
      {/* Background visual with Ken Burns effect */}
      {scene.imagePath && (
        <div
          style={{
            position: "absolute",
            inset: 0,
            transform: `scale(${zoom})`,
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
                "linear-gradient(180deg, rgba(0,0,0,0.7) 0%, rgba(0,0,0,0.1) 40%, rgba(0,0,0,0.85) 100%)",
            }}
          />
        </div>
      )}

      {/* Top Headline Banner */}
      <div
        style={{
          position: "absolute",
          top: 80,
          left: 40,
          right: 40,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          zIndex: 40,
        }}
      >
        <div
          style={{
            background: colors.primary,
            color: "#FFFFFF",
            padding: "8px 24px",
            borderRadius: 8,
            fontSize: 26,
            fontWeight: 900,
            letterSpacing: "0.1em",
            marginBottom: 16,
            boxShadow: `0 0 25px ${colors.primary}`,
          }}
        >
          {scene.badge || "BREAKING NEWS"}
        </div>

        <h1
          style={{
            transform: `scale(${titleScale})`,
            color: colors.secondary,
            fontSize: 54,
            fontWeight: 900,
            textAlign: "center",
            margin: 0,
            lineHeight: 1.25,
            textShadow: "0 6px 20px rgba(0,0,0,0.9), 0 0 30px rgba(255,230,0,0.4)",
          }}
        >
          {headline}
        </h1>
      </div>

      {/* Animated Subtitle */}
      <AnimatedCaption
        text={scene.japaneseText}
        badge={scene.title}
        words={scene.words}
        styleConfig={styleConfig}
      />

      {/* Voice Audio & SFX */}
      {scene.audioPath && <Audio src={resolveSrc(scene.audioPath)} volume={styleConfig.audio?.ttsVolume ?? 1.0} />}
      {scene.sfxPath && <Audio src={resolveSrc(scene.sfxPath)} volume={styleConfig.audio?.sfxVolume ?? 0.5} />}
    </div>
  );
};
