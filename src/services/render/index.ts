import path from "path";
import fs from "fs";
import { bundle } from "@remotion/bundler";
import { renderMedia, selectComposition } from "@remotion/renderer";
import { CompositionProps } from "../../types";

export interface RenderOptions {
  compositionId?: string;
  outputPath: string;
  props: CompositionProps;
  onProgress?: (progress: number) => void;
}

export async function renderShortsVideo(options: RenderOptions): Promise<string> {
  const rootDir = path.resolve(__dirname, "../../../");
  const entryPoint = path.resolve(rootDir, "src/index.ts");
  const compId = options.compositionId || "ShortsComposition";

  console.log(`[Renderer] Bundling composition from: ${entryPoint}...`);
  const bundleLocation = await bundle({
    entryPoint,
    webpackOverride: (config) => config,
  });

  console.log(`[Renderer] Selecting composition: ${compId}...`);
  const composition = await selectComposition({
    serveUrl: bundleLocation,
    id: compId,
    inputProps: options.props,
  });

  const outDir = path.dirname(options.outputPath);
  if (!fs.existsSync(outDir)) {
    fs.mkdirSync(outDir, { recursive: true });
  }

  console.log(`[Renderer] Rendering media to: ${options.outputPath}`);
  console.log(`[Renderer] Specs: ${composition.width}x${composition.height} @ ${composition.fps}fps, ${composition.durationInFrames} frames (~${(composition.durationInFrames / composition.fps).toFixed(1)}s)`);

  await renderMedia({
    composition,
    serveUrl: bundleLocation,
    codec: "h264",
    outputLocation: options.outputPath,
    inputProps: options.props,
    onProgress: ({ progress }) => {
      const pct = Math.floor(progress * 100);
      if (options.onProgress) options.onProgress(pct);
      process.stdout.write(`\r[Rendering MP4] Progress: ${pct}%`);
    },
  });

  console.log("\n[Renderer] Rendering completed successfully!");
  return options.outputPath;
}
