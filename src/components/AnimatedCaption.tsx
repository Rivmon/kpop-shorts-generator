import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { StyleConfig } from "../types";

interface AnimatedCaptionProps {
  text: string;
  badge?: string;
  styleConfig: StyleConfig;
}

export const AnimatedCaption: React.FC<AnimatedCaptionProps> = ({
  text,
  badge,
  styleConfig,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const scale = spring({
    frame,
    fps,
    config: {
      damping: 12,
      mass: 0.5,
      stiffness: 120,
    },
  });

  const opacity = interpolate(frame, [0, 8], [0, 1], {
    extrapolateRight: "clamp",
  });

  const { caption, colors } = styleConfig;

  return (
    <div
      style={{
        position: "absolute",
        left: 0,
        right: 0,
        bottom: `${caption.positionBottomPercent}%`,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        padding: "0 40px",
        zIndex: 50,
      }}
    >
      {badge && (
        <div
          style={{
            marginBottom: 16,
            padding: "8px 24px",
            background: colors.secondary,
            color: "#000000",
            fontWeight: 900,
            fontSize: 28,
            borderRadius: 999,
            letterSpacing: "0.08em",
            boxShadow: "0 8px 24px rgba(0,0,0,0.4)",
            transform: `scale(${scale})`,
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
          maxWidth: 960,
          background: "rgba(10, 10, 20, 0.75)",
          padding: "20px 32px",
          borderRadius: 24,
          backdropFilter: "blur(12px)",
          border: `2px solid rgba(255, 255, 255, 0.15)`,
          boxShadow: "0 16px 40px rgba(0, 0, 0, 0.6)",
        }}
      >
        <span
          style={{
            fontFamily: caption.fontFamily,
            fontSize: caption.fontSize,
            fontWeight: caption.fontWeight as any,
            color: colors.text,
            lineHeight: 1.35,
            wordBreak: "break-word",
            textShadow: `
              -${caption.strokeWidth}px -${caption.strokeWidth}px 0 ${caption.strokeColor},
               ${caption.strokeWidth}px -${caption.strokeWidth}px 0 ${caption.strokeColor},
              -${caption.strokeWidth}px  ${caption.strokeWidth}px 0 ${caption.strokeColor},
               ${caption.strokeWidth}px  ${caption.strokeWidth}px 0 ${caption.strokeColor},
               0 10px 20px rgba(0,0,0,0.8)
            `,
          }}
        >
          {text}
        </span>
      </div>
    </div>
  );
};
