import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { StyleConfig, SubtitleWord } from "../types";

interface AnimatedCaptionProps {
  text: string;
  badge?: string;
  words?: SubtitleWord[];
  styleConfig: StyleConfig;
}

export const AnimatedCaption: React.FC<AnimatedCaptionProps> = ({
  text,
  badge,
  words,
  styleConfig,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const enterScale = spring({
    frame,
    fps,
    config: {
      damping: 14,
      mass: 0.45,
      stiffness: 180,
    },
  });

  const opacity = interpolate(frame, [0, 4], [0, 1], {
    extrapolateRight: "clamp",
  });

  const { caption, colors } = styleConfig;
  const bottomPosition = caption.positionBottomPercent || 22;

  return (
    <div
      style={{
        position: "absolute",
        left: 0,
        right: 0,
        bottom: `${bottomPosition}%`,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        padding: "0 36px",
        zIndex: 60,
      }}
    >
      {badge && (
        <div
          style={{
            marginBottom: 10,
            padding: "6px 22px",
            background: `linear-gradient(90deg, ${colors.primary}, ${colors.secondary})`,
            color: "#FFFFFF",
            fontWeight: 900,
            fontSize: 24,
            borderRadius: 999,
            letterSpacing: "0.08em",
            boxShadow: `0 6px 20px rgba(236, 72, 153, 0.55)`,
            transform: `scale(${enterScale})`,
            border: "2px solid rgba(255, 255, 255, 0.7)",
          }}
        >
          {badge}
        </div>
      )}

      {/* Reference-style sleek neon-bordered dark capsule caption bar */}
      <div
        style={{
          transform: `scale(${enterScale})`,
          opacity,
          textAlign: "center",
          maxWidth: 980,
          width: "92%",
          background: "linear-gradient(180deg, rgba(12, 14, 24, 0.94) 0%, rgba(6, 7, 14, 0.96) 100%)",
          padding: "16px 34px",
          borderRadius: 28,
          border: `3px solid ${colors.accent}`,
          boxShadow: `0 12px 32px rgba(0, 0, 0, 0.85), 0 0 22px ${colors.accent}55`,
          position: "relative",
        }}
      >
        <div
          style={{
            fontFamily: caption.fontFamily || "'Noto Sans JP', 'Hiragino Kaku Gothic ProN', sans-serif",
            fontSize: Math.min(caption.fontSize || 42, 42),
            fontWeight: 900,
            color: colors.text,
            lineHeight: 1.32,
            wordBreak: "break-word",
            letterSpacing: "0.01em",
            display: "inline-block",
          }}
        >
          {words && words.length > 0 ? (
            words.map((w, i) => {
              const isActive = frame >= w.startFrame && frame <= w.endFrame;
              const isPast = frame > w.endFrame;

              let wordColor = colors.text;
              let wordShadow = "0 3px 6px rgba(0,0,0,0.95)";
              let wordScale = 1;

              if (isActive) {
                wordColor = "#FACC15"; // Bright punch yellow for active spoken phrase
                wordShadow = `0 0 18px ${colors.accent}, 0 3px 0 #000`;
                wordScale = 1.07;
              } else if (isPast) {
                wordColor = "#F4F4F5";
              }

              return (
                <span
                  key={i}
                  style={{
                    display: "inline-block",
                    margin: "0 3px",
                    color: wordColor,
                    transform: `scale(${wordScale})`,
                    textShadow: wordShadow,
                  }}
                >
                  {w.word}
                </span>
              );
            })
          ) : (
            <span style={{ textShadow: "0 3px 6px rgba(0,0,0,0.95)" }}>{text}</span>
          )}
        </div>
      </div>
    </div>
  );
};
