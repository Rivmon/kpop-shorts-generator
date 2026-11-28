import React from "react";
import { Audio, Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { SceneScript, StyleConfig } from "../types";
import { AnimatedCaption } from "./AnimatedCaption";

interface EndingProps {
  scene: SceneScript;
  styleConfig: StyleConfig;
}

const resolveSrc = (src?: string) => {
  if (!src) return "";
  if (src.startsWith("http://") || src.startsWith("https://") || src.startsWith("data:")) return src;
  return staticFile(src.replace(/^\//, ""));
};

export const Ending: React.FC<EndingProps> = ({ scene, styleConfig }) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const { colors } = styleConfig;

  const cardScale = spring({
    frame,
    fps,
    config: { damping: 10, mass: 0.8 },
  });

  const pulse = Math.sin(frame / 6) * 0.05 + 1;

  const zoom = interpolate(frame, [0, durationInFrames], [1, 1.1], {
    extrapolateRight: "clamp",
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
      {/* Background visual */}
      {scene.imagePath && (
        <div
          style={{
            position: "absolute",
            inset: 0,
            transform: `scale(${zoom})`,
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
                "linear-gradient(180deg, rgba(0,0,0,0.8) 0%, rgba(13,13,21,0.7) 50%, rgba(0,0,0,0.95) 100%)",
            }}
          />
        </div>
      )}

      {/* Main Call to Action Box */}
      <div
        style={{
          position: "absolute",
          top: "22%",
          left: 40,
          right: 40,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 24,
          transform: `scale(${cardScale})`,
          zIndex: 40,
        }}
      >
        <div
          style={{
            background: colors.secondary,
            color: "#000000",
            padding: "12px 36px",
            borderRadius: 999,
            fontSize: 34,
            fontWeight: 900,
            transform: `scale(${pulse})`,
            boxShadow: `0 0 35px ${colors.secondary}`,
          }}
        >
          💬 コメントで教えてね！
        </div>

        <div
          style={{
            background: colors.surface,
            padding: "24px 36px",
            borderRadius: 24,
            border: `2px solid ${colors.primary}`,
            textAlign: "center",
            boxShadow: "0 20px 50px rgba(0,0,0,0.7)",
          }}
        >
          <div
            style={{
              color: colors.accent,
              fontSize: 32,
              fontWeight: 800,
              marginBottom: 8,
            }}
          >
            👍 高評価＆チャンネル登録
          </div>
          <div style={{ color: colors.text, fontSize: 24 }}>
            次のK-POP速報もお楽しみに！
          </div>
        </div>
      </div>

      {/* Subtitle */}
      <AnimatedCaption
        text={scene.japaneseText}
        words={scene.words}
        styleConfig={styleConfig}
      />

      {/* Audio & SFX */}
      {scene.audioPath && <Audio src={resolveSrc(scene.audioPath)} volume={styleConfig.audio?.ttsVolume ?? 1.0} />}
      {scene.sfxPath && <Audio src={resolveSrc(scene.sfxPath)} volume={styleConfig.audio?.sfxVolume ?? 0.5} />}
    </div>
  );
};
