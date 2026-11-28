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
  const bgmPath = path.resolve(rootDir, styleConfig.audio?.bgmFile || "assets/bgm/kpop-future-pop.wav");
  const sfxDir = path.resolve(rootDir, "assets/sfx");

  const sfxTracks: { frame: number; path: string; volume: number }[] = [];
  let currentFrame = 0;

  for (const scene of scenes) {
    if (scene.sfxType) {
      const sfxFile = path.join(sfxDir, `${scene.sfxType}.wav`);
      if (fs.existsSync(sfxFile)) {
        scene.sfxPath = sfxFile;
        sfxTracks.push({
          frame: currentFrame,
          path: sfxFile,
          volume: styleConfig.audio?.sfxVolume ?? 0.5,
        });
      }
    }
    currentFrame += scene.durationInFrames || 120;
  }

  return {
    bgmPath,
    bgmVolume: styleConfig.audio?.bgmVolume ?? 0.18,
    duckingVolume: styleConfig.audio?.duckingVolume ?? 0.04,
    sfxTracks,
  };
}
