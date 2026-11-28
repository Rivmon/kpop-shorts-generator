import React from "react";
import { Audio, Series, staticFile } from "remotion";
import { CompositionProps, SceneScript, TemplateType } from "../types";
import { Hook } from "../components/Hook";
import { NewsScene } from "../components/NewsScene";
import { Ending } from "../components/Ending";
import { MotionBackground } from "../components/MotionBackground";
import { SceneHUD } from "../components/SceneHUD";

export function getDuckedBgmVolume(
  currentFrame: number,
  scenes: SceneScript[],
  normalVol = 0.55,
  duckedVol = 0.4
): number {
  let frameOffset = 0;
  for (const scene of scenes) {
    const duration = scene.durationInFrames || 120;
    if (scene.audioPath && currentFrame >= frameOffset && currentFrame < frameOffset + duration - 10) {
      return duckedVol;
    }
    frameOffset += duration;
  }
  return normalVol;
}

interface BaseTemplateShellProps extends CompositionProps {
  activeTemplate: TemplateType;
  primaryColor: string;
  secondaryColor: string;
  accentColor: string;
  bgMode?: "concert" | "comeback" | "breaking" | "default" | "none";
  bgmVolumeMultiplier?: number;
}

export const BaseTemplateShell: React.FC<BaseTemplateShellProps> = ({
  headline,
  scenes,
  bgmAudio,
  styleConfig,
  activeTemplate,
  primaryColor,
  secondaryColor,
  accentColor,
  bgMode = "concert",
  bgmVolumeMultiplier = 1,
}) => {
  const hookScene = scenes.find((s) => s.type === "hook") || scenes[0];
  const bodyScenes = scenes.filter((s) => s.type === "news" || s.type === "highlight");
  const endingScene = scenes.find((s) => s.type === "ending") || scenes[scenes.length - 1];

  const themedStyle = {
    ...styleConfig,
    colors: {
      ...styleConfig.colors,
      primary: primaryColor,
      secondary: secondaryColor,
      accent: accentColor,
      background: "#09090B",
    },
  };

  const bgmSource = bgmAudio || (themedStyle.audio?.bgmEnabled ? themedStyle.audio.bgmFile : undefined);
  const normalVol = (themedStyle.audio?.bgmVolume ?? 0.55) * bgmVolumeMultiplier;
  const duckVol = (themedStyle.audio?.duckingVolume ?? 0.4) * bgmVolumeMultiplier;

  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        backgroundColor: themedStyle.colors.background,
        position: "relative",
        overflow: "hidden",
      }}
    >
      {bgMode !== "none" && (
        <MotionBackground
          primaryColor={primaryColor}
          secondaryColor={secondaryColor}
          accentColor={accentColor}
          mode={bgMode}
        />
      )}

      {bgmSource && (
        <Audio
          src={
            bgmSource.startsWith("http") || bgmSource.startsWith("data:")
              ? bgmSource
              : staticFile(bgmSource.replace(/^\//, ""))
          }
          volume={(f) => getDuckedBgmVolume(f, scenes, normalVol, duckVol)}
        />
      )}

      {/* Top progress bar, running ticker, and BPM-synced equalizer */}
      <SceneHUD template={activeTemplate} headline={headline} styleConfig={themedStyle} />

      {/* Sequential Scenes */}
      <Series>
        {hookScene && (
          <Series.Sequence durationInFrames={hookScene.durationInFrames || 120}>
            <Hook
              scene={hookScene}
              headline={headline}
              styleConfig={themedStyle}
              template={activeTemplate}
            />
          </Series.Sequence>
        )}

        {bodyScenes.map((scene, idx) => (
          <Series.Sequence
            key={scene.id}
            durationInFrames={scene.durationInFrames || 135}
          >
            <NewsScene
              scene={scene}
              styleConfig={themedStyle}
              index={idx}
              template={activeTemplate}
            />
          </Series.Sequence>
        ))}

        {endingScene && (
          <Series.Sequence durationInFrames={endingScene.durationInFrames || 120}>
            <Ending
              scene={endingScene}
              styleConfig={themedStyle}
              template={activeTemplate}
            />
          </Series.Sequence>
        )}
      </Series>
    </div>
  );
};
