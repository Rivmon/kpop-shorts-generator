import React from "react";
import { interpolate, staticFile, useCurrentFrame } from "remotion";

export function resolveSrc(src?: string): string {
  if (!src) return "";
  if (src.startsWith("http://") || src.startsWith("https://") || src.startsWith("data:")) {
    return src;
  }
  return staticFile(src.replace(/^\//, ""));
}

/**
 * Brief white/neon flash + subtle camera shake on scene entry (frames 0..7)
 * to deliver the snappy cut tempo of high-retention YouTube videos.
 */
export const CutFlashOverlay: React.FC<{ color?: string; disabled?: boolean }> = ({
  color = "#FFFFFF",
  disabled = false,
}) => {
  const frame = useCurrentFrame();
  if (disabled || frame > 7) return null;
  const opacity = interpolate(frame, [0, 7], [0.65, 0], { extrapolateRight: "clamp" });
  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        backgroundColor: color,
        opacity,
        zIndex: 110,
        pointerEvents: "none",
      }}
    />
  );
};

export function usePunchMotion(frame: number, durationInFrames: number, index = 0) {
  // Snappy entry punch scale (1.12 -> 1.0 over first 8 frames), then gentle drift
  const entryPunch = interpolate(frame, [0, 8], [1.1, 1.0], {
    extrapolateRight: "clamp",
  });
  const slowDrift = interpolate(frame, [8, Math.max(9, durationInFrames)], [1.0, 1.06], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const scale = frame < 8 ? entryPunch : slowDrift;

  // Brief impact shake on first 6 frames
  const shakeDecay = frame < 6 ? (6 - frame) / 6 : 0;
  const shakeX = Math.sin(frame * 2.4) * 10 * shakeDecay;
  const shakeY = Math.cos(frame * 3.1) * 8 * shakeDecay;

  const tilt = index % 2 === 0 ? -1.8 : 1.8;

  return { scale, shakeX, shakeY, tilt };
}
