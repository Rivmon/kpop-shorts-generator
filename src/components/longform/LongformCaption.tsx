import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { StyleConfig, SubtitleWord } from "../../types";

interface LongformCaptionProps {
  text: string;
  words?: SubtitleWord[];
  styleConfig: StyleConfig;
  channelBadge?: string;
}

export const LongformCaption: React.FC<LongformCaptionProps> = ({
  text,
  words,
  styleConfig,
  channelBadge = "速報",
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { caption, colors } = styleConfig;

  const enterScale = spring({
    frame,
    fps,
    config: { damping: 16, stiffness: 200, mass: 0.4 },
  });

  const opacity = interpolate(frame, [0, 4], [0, 1], { extrapolateRight: "clamp" });

  return (
    <div
      style={{
        position: "absolute",
        left: 0,
        right: 0,
        bottom: "4.5%",
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        zIndex: 70,
        pointerEvents: "none",
      }}
    >
      <div
        style={{
          transform: `scale(${enterScale})`,
          opacity,
          width: "76%",
          maxWidth: 1460,
          background: "linear-gradient(180deg, rgba(10, 14, 24, 0.94) 0%, rgba(5, 7, 14, 0.96) 100%)",
          border: `3px solid ${colors.accent}`,
          borderRadius: 999,
          padding: "14px 44px",
          boxShadow: `0 10px 30px rgba(0,0,0,0.85), 0 0 20px ${colors.accent}44`,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          position: "relative",
        }}
      >
        <div
          style={{
            fontFamily: caption.fontFamily || "'Noto Sans JP', 'Malgun Gothic', sans-serif",
            fontSize: 36,
            fontWeight: 900,
            color: colors.text,
            textAlign: "center",
            lineHeight: 1.3,
            letterSpacing: "0.01em",
          }}
        >
          {words && words.length > 0 ? (
            words.map((w, i) => {
              const isActive = frame >= w.startFrame && frame <= w.endFrame;
              return (
                <span
                  key={i}
                  style={{
                    display: "inline-block",
                    margin: "0 4px",
                    color: isActive ? "#FACC15" : colors.text,
                    transform: isActive ? "scale(1.06)" : "scale(1)",
                    textShadow: isActive ? `0 0 14px ${colors.accent}, 0 2px 0 #000` : "0 2px 4px #000",
                  }}
                >
                  {w.word}
                </span>
              );
            })
          ) : (
            <span style={{ textShadow: "0 2px 4px #000" }}>{text}</span>
          )}
        </div>

        {/* Right-edge mini channel marker (inspired by reference video capsule bar) */}
        <div
          style={{
            position: "absolute",
            right: 18,
            background: `linear-gradient(135deg, ${colors.primary}, ${colors.secondary})`,
            color: "#FFFFFF",
            fontSize: 16,
            fontWeight: 900,
            padding: "6px 14px",
            borderRadius: 999,
            border: "2px solid #FFFFFF",
          }}
        >
          {channelBadge}
        </div>
      </div>
    </div>
  );
};
