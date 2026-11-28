import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { SceneScript, StyleConfig, TemplateType } from "../types";

interface InfographicOverlayProps {
  scene: SceneScript;
  template: TemplateType;
  styleConfig: StyleConfig;
}

interface ParsedMetric {
  target: number;
  prefix: string;
  suffix: string;
  raw: string;
}

/**
 * Extracts a prominent numeric metric (e.g. "205万枚", "15万人", "¥16,500", "4冠", "3days")
 * from scene title/badge/text so we can animate a fast count-up punch graphic.
 */
function extractKeyMetric(scene: SceneScript): ParsedMetric | null {
  const source = `${scene.title || ""} ${scene.badge || ""}`;
  // Skip plain dates like "2027.4.7-8" or "2/2-3" from count-up
  if (/\d+\/\d+|\d{4}\.\d+/.test(source)) return null;

  const m = source.match(/(¥|￥|約|計)?\s*(\d{1,3}(?:,\d{3})+|\d+(?:\.\d+)?)\s*(万枚|万人|万|億|%|位|冠|days?|回|公演|都市|円|ドル)?/i);
  if (!m) return null;

  const numStr = m[2].replace(/,/g, "");
  const target = parseFloat(numStr);
  if (!Number.isFinite(target) || target <= 1) return null;

  // Skip bare 4-digit calendar years (e.g. "2027 WORLD TOUR") without a unit or currency prefix
  if (!m[1] && !m[3] && target >= 2020 && target <= 2035) return null;

  return {
    prefix: m[1] || "",
    target,
    suffix: m[3] || "",
    raw: m[0].trim(),
  };
}

export const InfographicOverlay: React.FC<InfographicOverlayProps> = ({
  scene,
  template,
  styleConfig,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { colors } = styleConfig;

  if (template === "serious-news") return null;

  const metric = extractKeyMetric(scene);
  const popScale = spring({
    frame: Math.max(0, frame - 4),
    fps,
    config: { damping: 11, stiffness: 180, mass: 0.5 },
  });

  // Fast count-up over first 22 frames (0.73s)
  const countProgress = interpolate(frame, [4, 26], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const easedProgress = 1 - Math.pow(1 - countProgress, 3);

  const stampRot = interpolate(
    spring({ frame: Math.max(0, frame - 8), fps, config: { damping: 10 } }),
    [0, 1],
    [-25, -8]
  );

  // Rotating vinyl angle for comeback template
  const vinylDeg = (frame * 6) % 360;

  // Date/calendar detection for concert schedule scenes
  const dateMatch = `${scene.title || ""} ${scene.badge || ""}`.match(
    /(\d{4}[./]\d{1,2}[./]\d{1,2}(?:[-~・]\d{1,2})?|\d{1,2}\/\d{1,2}(?:[-~・]\d{1,2})?)/
  );

  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        pointerEvents: "none",
        zIndex: 48,
      }}
    >
      {/* 1. Count-Up Highlight Card (Reference-video style red/yellow punch box) */}
      {metric && (
        <div
          style={{
            position: "absolute",
            top: "52%",
            right: 48,
            transform: `scale(${popScale}) rotate(-3deg)`,
            background: "rgba(9, 9, 11, 0.92)",
            border: "4px solid #EF4444",
            borderRadius: 20,
            padding: "14px 28px",
            boxShadow: "0 12px 32px rgba(239, 68, 68, 0.5), 0 0 20px rgba(0,0,0,0.8)",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
          }}
        >
          <span
            style={{
              fontSize: 20,
              fontWeight: 900,
              color: colors.accent,
              letterSpacing: "0.08em",
            }}
          >
            {scene.badge || "KEY NUMBER"}
          </span>
          <span
            style={{
              fontSize: 64,
              fontWeight: 900,
              color: "#FACC15",
              lineHeight: 1.1,
              textShadow: "0 4px 0 #000000, 0 0 24px rgba(250, 204, 21, 0.6)",
            }}
          >
            {metric.prefix}
            {Math.round(metric.target * easedProgress).toLocaleString()}
            {metric.suffix}
          </span>
        </div>
      )}

      {/* 2. Template-Specific Visual Props */}
      {template === "concert" && dateMatch && (
        <div
          style={{
            position: "absolute",
            top: "53%",
            left: 48,
            transform: `scale(${popScale}) rotate(${stampRot}deg)`,
            background: `linear-gradient(135deg, ${colors.primary}, ${colors.secondary})`,
            border: "3px solid #FFFFFF",
            borderRadius: 18,
            padding: "12px 24px",
            boxShadow: "0 14px 30px rgba(0,0,0,0.65)",
            display: "flex",
            alignItems: "center",
            gap: 12,
          }}
        >
          <span style={{ fontSize: 34 }}>🎫</span>
          <div style={{ display: "flex", flexDirection: "column" }}>
            <span style={{ fontSize: 16, fontWeight: 900, color: "#FDE047" }}>CONCERT DATE</span>
            <span style={{ fontSize: 30, fontWeight: 900, color: "#FFFFFF" }}>{dateMatch[1]}</span>
          </div>
        </div>
      )}

      {template === "comeback" && (
        <div
          style={{
            position: "absolute",
            top: "49%",
            right: 44,
            width: 148,
            height: 148,
            borderRadius: "50%",
            background: "radial-gradient(circle, #18181B 22%, #27272A 24%, #09090B 60%, #EC4899 98%)",
            border: "4px solid #22D3EE",
            boxShadow: "0 0 28px rgba(236, 72, 153, 0.6)",
            transform: `scale(${popScale}) rotate(${vinylDeg}deg)`,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <div
            style={{
              width: 44,
              height: 44,
              borderRadius: "50%",
              background: colors.secondary,
              border: "3px solid #FFFFFF",
            }}
          />
        </div>
      )}

      {template === "record-achievement" && (
        <div
          style={{
            position: "absolute",
            top: "51%",
            left: 48,
            transform: `scale(${popScale}) rotate(${stampRot}deg)`,
            background: "linear-gradient(135deg, #FACC15, #EA580C)",
            border: "3px solid #FFFFFF",
            borderRadius: 999,
            padding: "10px 24px",
            boxShadow: "0 10px 28px rgba(250, 204, 21, 0.6)",
            display: "flex",
            alignItems: "center",
            gap: 10,
          }}
        >
          <span style={{ fontSize: 34 }}>🏆</span>
          <span style={{ fontSize: 28, fontWeight: 900, color: "#09090B" }}>RECORD!</span>
        </div>
      )}

      {template === "breaking-news" && scene.type === "hook" && (
        <div
          style={{
            position: "absolute",
            top: "52%",
            left: 48,
            transform: `scale(${popScale}) rotate(-6deg)`,
            background: "#EF4444",
            border: "4px solid #FACC15",
            padding: "10px 26px",
            borderRadius: 10,
            boxShadow: "0 10px 28px rgba(239, 68, 68, 0.7)",
          }}
        >
          <span style={{ fontSize: 34, fontWeight: 900, color: "#FFFFFF", letterSpacing: "0.1em" }}>
            ⚡ BREAKING!
          </span>
        </div>
      )}
    </div>
  );
};
