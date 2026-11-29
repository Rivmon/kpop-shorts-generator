import React from "react";
import { Audio, Series, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { CompositionProps } from "../types";
import { getDuckedBgmVolume } from "../templates/BaseTemplateShell";
import {
  ChapterScene,
  ChartScene,
  SplitScene,
  StandardWideScene,
  TableScene,
} from "../components/longform/LongformScenes";

export const LongformTemplate: React.FC<CompositionProps> = ({
  headline,
  scenes,
  bgmAudio,
  styleConfig,
}) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();

  const themedStyle = {
    ...styleConfig,
    colors: {
      ...styleConfig.colors,
      primary: "#8B5CF6",
      secondary: "#EC4899",
      accent: "#22D3EE",
      background: "#09090B",
    },
  };

  const bgmSource = bgmAudio || (themedStyle.audio?.bgmEnabled ? themedStyle.audio.bgmFile : undefined);
  const normalVol = themedStyle.audio?.bgmVolume ?? 0.55;
  const duckVol = themedStyle.audio?.duckingVolume ?? 0.4;
  const progressPct = Math.min(100, (frame / Math.max(1, durationInFrames - 1)) * 100);

  // Determine current section label from the most recent chapter/badge
  let activeSection = headline;
  let cursor = 0;
  for (const s of scenes) {
    const dur = s.durationInFrames || 120;
    if (frame >= cursor && (s.type === "chapter" || s.badge)) {
      activeSection = s.badge || s.title || activeSection;
    }
    cursor += dur;
  }

  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        backgroundColor: "#09090B",
        position: "relative",
        overflow: "hidden",
      }}
    >
      {/* Top Retention Progress Bar */}
      <div
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          right: 0,
          height: 6,
          backgroundColor: "rgba(255,255,255,0.12)",
          zIndex: 120,
        }}
      >
        <div
          style={{
            width: `${progressPct}%`,
            height: "100%",
            background: `linear-gradient(90deg, ${themedStyle.colors.primary}, ${themedStyle.colors.accent})`,
          }}
        />
      </div>

      {/* Top-left Active Section Tag (like "• 크래프톤" in reference video) */}
      <div
        style={{
          position: "absolute",
          top: 22,
          left: 36,
          zIndex: 100,
          padding: "6px 18px",
          borderRadius: 999,
          background: "rgba(9, 9, 11, 0.85)",
          border: `2px solid ${themedStyle.colors.accent}88`,
          color: "#FFFFFF",
          fontSize: 22,
          fontWeight: 900,
          display: "flex",
          alignItems: "center",
          gap: 10,
        }}
      >
        <span style={{ color: "#FACC15" }}>•</span>
        <span>{activeSection.slice(0, 32)}</span>
      </div>

      {/* Looped + Ducked BGM so multi-minute videos never run silent */}
      {bgmSource && (
        <Audio
          loop
          src={
            bgmSource.startsWith("http") || bgmSource.startsWith("data:")
              ? bgmSource
              : staticFile(bgmSource.replace(/^\//, ""))
          }
          volume={(f) => getDuckedBgmVolume(f, scenes, normalVol, duckVol)}
        />
      )}

      <Series>
        {scenes.map((scene, idx) => {
          const dur = scene.durationInFrames || 120;
          return (
            <Series.Sequence key={scene.id} durationInFrames={dur}>
              {scene.type === "chapter" ? (
                <ChapterScene scene={scene} styleConfig={themedStyle} index={idx} headline={headline} />
              ) : scene.type === "chart" ? (
                <ChartScene scene={scene} styleConfig={themedStyle} index={idx} headline={headline} />
              ) : scene.type === "table" ? (
                <TableScene scene={scene} styleConfig={themedStyle} index={idx} headline={headline} />
              ) : scene.type === "split" ? (
                <SplitScene scene={scene} styleConfig={themedStyle} index={idx} headline={headline} />
              ) : (
                <StandardWideScene scene={scene} styleConfig={themedStyle} index={idx} headline={headline} />
              )}
            </Series.Sequence>
          );
        })}
      </Series>
    </div>
  );
};
