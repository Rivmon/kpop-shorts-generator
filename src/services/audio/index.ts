import path from "path";
import fs from "fs";
import { SceneScript, StyleConfig } from "../../types";

export interface AudioMixPlan {
  bgmPath: string;
  bgmVolume: number;
  duckingVolume: number;
  sfxTracks: { frame: number; path: string; volume: number }[];
}

export function prepareAudioMix(
  scenes: SceneScript[],
  styleConfig: StyleConfig,
  rootDir: string
): AudioMixPlan {
  const publicDir = path.resolve(rootDir, "public");
  const sfxPublicDir = path.join(publicDir, "assets/sfx");

  const sfxTracks: { frame: number; path: string; volume: number }[] = [];
  let currentFrame = 0;

  for (const scene of scenes) {
    if (scene.sfxType) {
      const sfxFileName = `${scene.sfxType}.wav`;
      const sfxFilePath = path.join(sfxPublicDir, sfxFileName);
      if (fs.existsSync(sfxFilePath)) {
        scene.sfxPath = `assets/sfx/${sfxFileName}`;
        sfxTracks.push({
          frame: currentFrame,
          path: scene.sfxPath,
          volume: styleConfig.audio?.sfxVolume ?? 0.5,
        });
      }
    }
    currentFrame += scene.durationInFrames || 120;
  }

  return {
    bgmPath: "assets/bgm/kpop-future-pop.wav",
    bgmVolume: styleConfig.audio?.bgmVolume ?? 0.18,
    duckingVolume: styleConfig.audio?.duckingVolume ?? 0.04,
    sfxTracks,
  };
}
