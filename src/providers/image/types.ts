export interface ImageOptions {
  outputFilePath: string;
  width?: number; // 1080
  height?: number; // 1920
  aspectRatio?: string; // "9:16"
  headline?: string;
  theme?: string;
}

export interface IImageProvider {
  name: string;
  generateImage(prompt: string, options: ImageOptions): Promise<string>;
}
