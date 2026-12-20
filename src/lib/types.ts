export interface BgColor {
  kind: "color";
  color: string;
}

export interface BgGradient {
  kind: "gradient";
  from: string;
  to: string;
  name: string;
}

export interface BgImage {
  kind: "image";
  dataUrl: string;
  blur: number; // 0..100
  dim: number; // 0..100
}

export interface BgNone {
  kind: "none";
}

export type BgConfig = BgColor | BgGradient | BgImage | BgNone;

export interface Photo {
  url: string; // dataURL of the (downscaled) original
  width: number;
  height: number;
  name: string;
  blob: Blob; // fed to the AI engine
}

export interface Cutout {
  url: string; // object URL of the transparent PNG
  width: number;
  height: number;
}

export interface SessionItem {
  id: number;
  photo: Photo;
  cutout: Cutout;
}

export type EngineStatus = "idle" | "loading" | "ready";

export interface RunProgress {
  phase: "fetch" | "run";
  label: string;
  pct: number; // 0..100
}
