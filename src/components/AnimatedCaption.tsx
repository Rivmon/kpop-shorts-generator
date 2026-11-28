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

  const scale = spring({
    frame,
    fps,
    config: {
      damping: 14,
      mass: 0.6,
      stiffness: 140,
    },
  });

  const opacity = interpolate(frame, [0, 6], [0, 1], {
    extrapolateRight: "clamp",
  });

  const { caption, colors } = styleConfig;

  // Safe area position: typically 24% to 28% from bottom to avoid TikTok/YouTube Shorts UI overlap
  const bottomPosition = caption.positionBottomPercent || 24;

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
        padding: "0 48px",
        zIndex: 50,
      }}
    >
      {badge && (
        <div
          style={{
            marginBottom: 14,
            padding: "8px 26px",
            background: `linear-gradient(90deg, ${colors.primary}, ${colors.secondary})`,
            color: "#FFFFFF",
            fontWeight: 900,
            fontSize: 26,
            borderRadius: 999,
            letterSpacing: "0.1em",
            boxShadow: `0 8px 24px rgba(236, 72, 153, 0.5)`,
            transform: `scale(${scale})`,
            textTransform: "uppercase",
            border: "2px solid rgba(255, 255, 255, 0.4)",
          }}
        >
          {badge}
        </div>
      )}

      <div
        style={{
          transform: `scale(${scale})`,
          opacity,
          textAlign: "center",
          maxWidth: 980,
          background: "rgba(9, 9, 11, 0.85)",
          padding: "24px 36px",
          borderRadius: 24,
          backdropFilter: "blur(16px)",
          border: `2px solid rgba(255, 255, 255, 0.2)`,
          boxShadow: "0 20px 50px rgba(0, 0, 0, 0.8), inset 0 0 20px rgba(139, 92, 246, 0.2)",
        }}
      >
        <div
          style={{
            fontFamily: caption.fontFamily || "'Noto Sans JP', 'Hiragino Kaku Gothic ProN', sans-serif",
            fontSize: caption.fontSize || 42,
            fontWeight: 900,
            color: colors.text,
            lineHeight: 1.4,
            wordBreak: "break-word",
            letterSpacing: "0.02em",
            display: "inline-block",
          }}
        >
          {words && words.length > 0 ? (
            words.map((w, i) => {
              const isActive = frame >= w.startFrame && frame <= w.endFrame;
              const isPast = frame > w.endFrame;

              let wordColor = colors.text;
              let wordShadow = "none";
              let wordScale = 1;

              if (isActive) {
                wordColor = caption.highlightColor || colors.accent;
                wordShadow = `0 0 16px ${colors.accent}`;
                wordScale = 1.08;
              } else if (isPast) {
                wordColor = "#E4E4E7";
              }

              return (
                <span
                  key={i}
                  style={{
                    display: "inline-block",
                    margin: "0 4px",
                    color: wordColor,
                    transform: `scale(${wordScale})`,
                    transition: "transform 0.1s ease, color 0.1s ease",
                    textShadow: wordShadow,
                  }}
                >
                  {w.word}
                </span>
              );
            })
          ) : (
            <span
              style={{
                textShadow: `
                  -${caption.strokeWidth || 3}px -${caption.strokeWidth || 3}px 0 ${caption.strokeColor || "#000"},
                   ${caption.strokeWidth || 3}px -${caption.strokeWidth || 3}px 0 ${caption.strokeColor || "#000"},
                  -${caption.strokeWidth || 3}px  ${caption.strokeWidth || 3}px 0 ${caption.strokeColor || "#000"},
                   ${caption.strokeWidth || 3}px  ${caption.strokeWidth || 3}px 0 ${caption.strokeColor || "#000"},
                  0 8px 18px rgba(0,0,0,0.9)
                `,
              }}
            >
              {text}
            </span>
          )}
        </div>
      </div>
    </div>
  );
};
