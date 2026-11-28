import React from "react";
import { Audio, Img, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { SceneScript, StyleConfig, TemplateType } from "../types";
import { AnimatedCaption } from "./AnimatedCaption";
import { InfographicOverlay } from "./InfographicOverlay";
import { CutFlashOverlay, resolveSrc, usePunchMotion } from "./sceneUtils";

interface NewsSceneProps {
  scene: SceneScript;
  styleConfig: StyleConfig;
  index: number;
  template?: TemplateType;
}

export const NewsScene: React.FC<NewsSceneProps> = ({
  scene,
  styleConfig,
  index,
  template = "concert",
}) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const { colors } = styleConfig;
  const isSerious = template === "serious-news";

  const { scale, shakeX, shakeY, tilt } = usePunchMotion(frame, durationInFrames, index + 1);

  const slideDir = index % 2 === 0 ? -90 : 90;
  const cardSlideX = interpolate(
    spring({ frame, fps, config: { damping: 13, stiffness: 170 } }),
    [0, 1],
    [slideDir, 0]
  );

  const panX = interpolate(
    frame,
    [0, durationInFrames],
    index % 2 === 0 ? [-14, 14] : [14, -14],
    { extrapolateRight: "clamp" }
  );

  const badgeEnter = spring({
    frame,
    fps,
    config: { damping: 11, stiffness: 180 },
  });

  const resolvedImg = resolveSrc(scene.imagePath);
  const frameBorderColor = index % 2 === 0 ? colors.secondary : colors.accent;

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
            filter: "blur(28px) brightness(0.35) saturate(1.25)",
            transform: `scale(1.15) translate(${panX}px, 0px)`,
          }}
        >
          <Img
            src={resolvedImg}
            style={{ width: "100%", height: "100%", objectFit: "cover" }}
          />
        </div>
      )}

      {/* Top Bold Point Header */}
      <div
        style={{
          position: "absolute",
          top: 78,
          left: 36,
          right: 36,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 12,
          zIndex: 50,
          transform: `scale(${badgeEnter}) translate(${shakeX}px, ${shakeY}px)`,
        }}
      >
        <span
          style={{
            background: `linear-gradient(90deg, ${colors.primary}, ${colors.secondary})`,
            color: "#FFFFFF",
            padding: "8px 26px",
            borderRadius: 999,
            fontSize: 26,
            fontWeight: 900,
            letterSpacing: "0.08em",
            border: "2px solid #FFFFFF",
            boxShadow: `0 0 24px ${colors.primary}`,
          }}
        >
          {scene.badge || `POINT ${index + 1}`}
        </span>
        {scene.title && (
          <div
            style={{
              color: "#FACC15",
              fontSize: 52,
              fontWeight: 900,
              textAlign: "center",
              lineHeight: 1.2,
              WebkitTextStroke: "2px #09090B",
              textShadow: "0 5px 0 #09090B, 0 10px 26px rgba(0,0,0,0.95)",
            }}
          >
            {scene.title}
          </div>
        )}
      </div>

      {/* Center Bright Artist Photo Card (Alternating Tilt & Slide Entry) */}
      {resolvedImg && (
        <div
          style={{
            position: "absolute",
            top: 300,
            left: "50%",
            width: 880,
            height: 670,
            transform: `translate(calc(-50% + ${cardSlideX}px), 0px) scale(${scale}) rotate(${isSerious ? 0 : tilt}deg)`,
            borderRadius: 28,
            overflow: "hidden",
            border: `5px solid ${frameBorderColor}`,
            boxShadow: `0 24px 60px rgba(0,0,0,0.88), 0 0 34px ${frameBorderColor}77`,
            zIndex: 35,
            backgroundColor: "#111118",
          }}
        >
          <Img
            src={resolvedImg}
            style={{
              width: "100%",
              height: "100%",
              objectFit: "cover",
              transform: `scale(1.06) translate(${panX * 0.6}px, 0px)`,
            }}
          />
        </div>
      )}

      {/* Template / Number Infographic Popups */}
      <InfographicOverlay scene={scene} template={template} styleConfig={styleConfig} />

      {/* Captions */}
      <AnimatedCaption
        text={scene.japaneseText}
        words={scene.words}
        styleConfig={styleConfig}
      />

      {/* Snappy Cut Flash */}
      <CutFlashOverlay color={frameBorderColor} disabled={isSerious} />

      {/* Voice Audio & SFX */}
      {scene.audioPath && <Audio src={resolveSrc(scene.audioPath)} volume={styleConfig.audio?.ttsVolume ?? 1.0} />}
      {scene.sfxPath && <Audio src={resolveSrc(scene.sfxPath)} volume={styleConfig.audio?.sfxVolume ?? 0.5} />}
    </div>
  );
};
