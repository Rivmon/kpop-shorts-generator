import React from "react";
import { Audio, Img, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { SceneScript, StyleConfig, TemplateType } from "../types";
import { AnimatedCaption } from "./AnimatedCaption";
import { CutFlashOverlay, resolveSrc } from "./sceneUtils";

interface EndingProps {
  scene: SceneScript;
  styleConfig: StyleConfig;
  template?: TemplateType;
}

export const Ending: React.FC<EndingProps> = ({
  scene,
  styleConfig,
  template = "concert",
}) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const { colors } = styleConfig;
  const isSerious = template === "serious-news";

  const cardScale = spring({
    frame,
    fps,
    config: { damping: 11, stiffness: 160, mass: 0.7 },
  });

  const pulse = Math.sin(frame / 6) * 0.05 + 1;
  const zoom = interpolate(frame, [0, durationInFrames], [1, 1.08], {
    extrapolateRight: "clamp",
  });

  const resolvedImg = resolveSrc(scene.imagePath);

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
      {/* Blurred Ambient Backdrop */}
      {resolvedImg && (
        <div
          style={{
            position: "absolute",
            inset: "-10%",
            width: "120%",
            height: "120%",
            filter: "blur(26px) brightness(0.32)",
            transform: `scale(${zoom * 1.1})`,
          }}
        >
          <Img
            src={resolvedImg}
            style={{ width: "100%", height: "100%", objectFit: "cover" }}
          />
        </div>
      )}

      {/* Top Crisp Photo Thumbnail + CTA Box */}
      <div
        style={{
          position: "absolute",
          top: 90,
          left: 40,
          right: 40,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 24,
          transform: `scale(${cardScale})`,
          zIndex: 45,
        }}
      >
        {resolvedImg && (
          <div
            style={{
              width: 380,
              height: 380,
              borderRadius: "50%",
              overflow: "hidden",
              border: `5px solid ${colors.accent}`,
              boxShadow: `0 18px 48px rgba(0,0,0,0.8), 0 0 32px ${colors.primary}`,
            }}
          >
            <Img
              src={resolvedImg}
              style={{ width: "100%", height: "100%", objectFit: "cover" }}
            />
          </div>
        )}

        <div
          style={{
            background: colors.secondary,
            color: "#FFFFFF",
            padding: "14px 40px",
            borderRadius: 999,
            fontSize: 36,
            fontWeight: 900,
            transform: `scale(${pulse})`,
            border: "3px solid #FFFFFF",
            boxShadow: `0 0 36px ${colors.secondary}`,
          }}
        >
          💬 コメントで教えてね！
        </div>

        <div
          style={{
            background: colors.surface,
            padding: "22px 36px",
            borderRadius: 24,
            border: `3px solid ${colors.primary}`,
            textAlign: "center",
            boxShadow: "0 20px 50px rgba(0,0,0,0.8)",
          }}
        >
          <div
            style={{
              color: "#FACC15",
              fontSize: 34,
              fontWeight: 900,
              marginBottom: 8,
            }}
          >
            👍 高評価＆チャンネル登録
          </div>
          <div style={{ color: colors.text, fontSize: 24, fontWeight: 700 }}>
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

      <CutFlashOverlay color="#FFFFFF" disabled={isSerious} />

      {/* Audio & SFX */}
      {scene.audioPath && <Audio src={resolveSrc(scene.audioPath)} volume={styleConfig.audio?.ttsVolume ?? 1.0} />}
      {scene.sfxPath && <Audio src={resolveSrc(scene.sfxPath)} volume={styleConfig.audio?.sfxVolume ?? 0.5} />}
    </div>
  );
};
