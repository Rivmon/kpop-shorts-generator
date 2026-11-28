import React from "react";
import { Audio, Img, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { SceneScript, StyleConfig, TemplateType } from "../types";
import { AnimatedCaption } from "./AnimatedCaption";
import { InfographicOverlay } from "./InfographicOverlay";
import { CutFlashOverlay, resolveSrc, usePunchMotion } from "./sceneUtils";

interface HookProps {
  scene: SceneScript;
  headline: string;
  styleConfig: StyleConfig;
  template?: TemplateType;
}

export const Hook: React.FC<HookProps> = ({
  scene,
  headline,
  styleConfig,
  template = "concert",
}) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const { colors } = styleConfig;
  const isSerious = template === "serious-news";

  const { scale, shakeX, shakeY } = usePunchMotion(frame, durationInFrames, 0);

  const titleScale = spring({
    frame,
    fps,
    config: { damping: 10, stiffness: 190, mass: 0.5 },
  });

  const cardEnterY = interpolate(
    spring({ frame, fps, config: { damping: 12, stiffness: 160 } }),
    [0, 1],
    [70, 0]
  );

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
            filter: "blur(26px) brightness(0.38) saturate(1.3)",
            transform: `scale(1.15)`,
          }}
        >
          <Img
            src={resolvedImg}
            style={{ width: "100%", height: "100%", objectFit: "cover" }}
          />
        </div>
      )}

      {/* Top Headline Banner */}
      <div
        style={{
          position: "absolute",
          top: 72,
          left: 36,
          right: 36,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          zIndex: 50,
          transform: `translate(${shakeX}px, ${shakeY}px)`,
        }}
      >
        <div
          style={{
            background: isSerious ? colors.primary : "#EF4444",
            color: "#FFFFFF",
            padding: "8px 26px",
            borderRadius: 10,
            fontSize: 28,
            fontWeight: 900,
            letterSpacing: "0.1em",
            marginBottom: 14,
            border: "3px solid #FACC15",
            boxShadow: `0 0 28px ${colors.secondary}`,
            transform: `scale(${titleScale}) rotate(-2deg)`,
          }}
        >
          {scene.badge || "速報"}
        </div>

        <h1
          style={{
            transform: `scale(${titleScale})`,
            color: "#FFFFFF",
            fontSize: 44,
            fontWeight: 900,
            textAlign: "center",
            margin: 0,
            padding: "0 12px",
            lineHeight: 1.26,
            WebkitTextStroke: "2px #09090B",
            textShadow: `0 6px 0 #09090B, 0 10px 28px rgba(0,0,0,0.95), 0 0 32px ${colors.primary}`,
          }}
        >
          {headline}
        </h1>
      </div>

      {/* Center Hero Photo Frame (Bright, Crisp Artist Photo) */}
      {resolvedImg && (
        <div
          style={{
            position: "absolute",
            top: 340,
            left: "50%",
            width: 860,
            height: 620,
            transform: `translate(-50%, ${cardEnterY}px) scale(${scale}) rotate(-1.2deg)`,
            borderRadius: 28,
            overflow: "hidden",
            border: `5px solid ${colors.accent}`,
            boxShadow: `0 24px 60px rgba(0,0,0,0.85), 0 0 36px ${colors.primary}88`,
            zIndex: 35,
            backgroundColor: "#111118",
          }}
        >
          <Img
            src={resolvedImg}
            style={{ width: "100%", height: "100%", objectFit: "cover" }}
          />
          {/* Subtle corner shine */}
          <div
            style={{
              position: "absolute",
              inset: 0,
              boxShadow: "inset 0 0 40px rgba(0,0,0,0.35)",
              pointerEvents: "none",
            }}
          />
        </div>
      )}

      {/* Template / Number Infographic Popups */}
      <InfographicOverlay scene={scene} template={template} styleConfig={styleConfig} />

      {/* Animated Subtitle */}
      <AnimatedCaption
        text={scene.japaneseText}
        badge={scene.title}
        words={scene.words}
        styleConfig={styleConfig}
      />

      {/* Cut Flash */}
      <CutFlashOverlay color="#FFFFFF" disabled={isSerious} />

      {/* Voice Audio & SFX */}
      {scene.audioPath && <Audio src={resolveSrc(scene.audioPath)} volume={styleConfig.audio?.ttsVolume ?? 1.0} />}
      {scene.sfxPath && <Audio src={resolveSrc(scene.sfxPath)} volume={styleConfig.audio?.sfxVolume ?? 0.5} />}
    </div>
  );
};
