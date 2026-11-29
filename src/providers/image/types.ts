export interface ImageOptions {
  outputFilePath: string;
  width?: number; // 1080
  height?: number; // 1920
  aspectRatio?: string; // "9:16"
  headline?: string;
  theme?: string;
  /** Explicit Latin-script artist name for photo search; wins over headline extraction. */
  artist?: string;
  /** Per-scene search query override for multi-topic longform scenes. */
  imageQuery?: string;
}

export interface IImageProvider {
  name: string;
  generateImage(prompt: string, options: ImageOptions): Promise<string>;
}
