import React from "react";
import { interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { StyleConfig, TemplateType } from "../types";

interface SceneHUDProps {
  template: TemplateType;
  headline: string;
  styleConfig: StyleConfig;
}

const TICKER_LABELS: Record<TemplateType, string> = {
  concert: "LIVE TOUR NEWS  ★  K-POP CONCERT ALERT  ★  オシカツ速報  ★  TICKET & SCHEDULE  ★  ",
  comeback: "COMEBACK FLASH  ♪  NEW ALBUM RELEASE  ♪  オシカツ速報  ♪  TRACKLIST & MV  ♪  ",
  "breaking-news": "BREAKING K-POP NEWS  ⚡  緊急速報  ⚡  オシカツ速報  ⚡  OFFICIAL UPDATE  ⚡  ",
  "record-achievement": "NEW RECORD  🏆  CHART NO.1 ACHIEVEMENT  🏆  オシカツ速報  🏆  MILESTONE  🏆  ",
  entertainment: "K-POP TREND  ★  ENTERTAINMENT NEWS  ★  オシカツ速報  ★  HOT TOPIC  ★  ",
  "serious-news": "OFFICIAL STATEMENT  •  K-POP NEWS BRIEFING  •  オシカツ速報  •  ",
};

export const SceneHUD: React.FC<SceneHUDProps> = ({
  template,
  styleConfig,
}) => {
  const frame = useCurrentFrame();
  const { durationInFrames, fps } = useVideoConfig();
  const { colors } = styleConfig;

  const isSerious = template === "serious-news";
  const progressPct = Math.min(100, (frame / Math.max(1, durationInFrames - 1)) * 100);

  // Continuous horizontal scroll for top news ticker
  const tickerX = -((frame * 4.5) % 1200);

  // Simulated 126 BPM beat pulse for equalizer bars
  const beatPhase = (frame / fps) * (126 / 60) * Math.PI * 2;
  const barCount = 18;

  const tickerText = TICKER_LABELS[template] || TICKER_LABELS.concert;

  return (
    <>
      {/* Top Retention Progress Bar */}
      <div
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          right: 0,
          height: 8,
          backgroundColor: "rgba(255,255,255,0.12)",
          zIndex: 120,
        }}
      >
        <div
          style={{
            width: `${progressPct}%`,
            height: "100%",
            background: `linear-gradient(90deg, ${colors.primary}, ${colors.secondary}, ${colors.accent})`,
            boxShadow: `0 0 14px ${colors.accent}`,
          }}
        />
      </div>

      {/* Top Running News Ticker Tape */}
      {!isSerious && (
        <div
          style={{
            position: "absolute",
            top: 14,
            left: 0,
            right: 0,
            height: 40,
            background: "rgba(9, 9, 11, 0.85)",
            borderTop: `1px solid ${colors.primary}88`,
            borderBottom: `1px solid ${colors.accent}88`,
            display: "flex",
            alignItems: "center",
            overflow: "hidden",
            zIndex: 95,
          }}
        >
          <div
            style={{
              display: "flex",
              whiteSpace: "nowrap",
              transform: `translateX(${tickerX}px)`,
              fontSize: 18,
              fontWeight: 900,
              letterSpacing: "0.14em",
              color: colors.accent,
            }}
          >
            <span>{tickerText.repeat(4)}</span>
          </div>
        </div>
      )}

      {/* Bottom BPM-Synced Equalizer Bars (above YouTube Shorts bottom UI safe zone) */}
      {!isSerious && (
        <div
          style={{
            position: "absolute",
            bottom: "15.5%",
            left: "50%",
            transform: "translateX(-50%)",
            display: "flex",
            alignItems: "flex-end",
            justifyContent: "center",
            gap: 8,
            height: 36,
            zIndex: 45,
            opacity: 0.78,
          }}
        >
          {Array.from({ length: barCount }).map((_, idx) => {
            const wave = Math.abs(Math.sin(beatPhase + idx * 0.55));
            const barHeight = interpolate(wave, [0, 1], [6, 34]);
            const barColor =
              idx % 3 === 0 ? colors.accent : idx % 3 === 1 ? colors.secondary : colors.primary;
            return (
              <div
                key={idx}
                style={{
                  width: 8,
                  height: barHeight,
                  borderRadius: 4,
                  backgroundColor: barColor,
                  boxShadow: `0 0 8px ${barColor}99`,
                }}
              />
            );
          })}
        </div>
      )}
    </>
  );
};
