import type { BgConfig, Photo } from "./types";

export const MAX_DIM = 2048;

/** ctx.filter (feathering, blur, shadow softening) isn't available everywhere. */
const supportsCanvasFilter = (() => {
  if (typeof document === "undefined") return false;
  const ctx = document.createElement("canvas").getContext("2d");
  return !!ctx && typeof ctx.filter === "string";
})();

export function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error("Could not decode image"));
    img.src = src;
  });
}

/**
 * Decode a file honoring EXIF orientation, downscale to MAX_DIM,
 * and return everything we need: a display dataURL + a blob for the engine.
 */
export async function fileToPhoto(file: File): Promise<Photo> {
  let sw = 0;
  let sh = 0;
  let source: CanvasImageSource | null = null;
  let bmp: ImageBitmap | null = null;

  try {
    bmp = await createImageBitmap(file, { imageOrientation: "from-image" });
    sw = bmp.width;
    sh = bmp.height;
    source = bmp;
  } catch {
    bmp = null;
  }

  if (!source) {
    const img = await loadImage(URL.createObjectURL(file));
    sw = img.naturalWidth;
    sh = img.naturalHeight;
    source = img;
  }

  if (!sw || !sh) throw new Error("Empty image");

  const scale = Math.min(1, MAX_DIM / Math.max(sw, sh));
  const w = Math.max(1, Math.round(sw * scale));
  const h = Math.max(1, Math.round(sh * scale));

  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d")!;
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(source, 0, 0, w, h);
  bmp?.close?.();

  const blob = await new Promise<Blob>((resolve, reject) =>
    canvas.toBlob((b) => (b ? resolve(b) : reject(new Error("Encode failed"))), "image/png")
  );

  return { url: canvas.toDataURL("image/png"), width: w, height: h, name: file.name, blob };
}

function makeCanvas(w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  return [c, c.getContext("2d")!];
}

/** Subject with alpha-only feathering (no dark fringes at the edges). */
function featherSubject(
  cutout: HTMLImageElement,
  w: number,
  h: number,
  px: number
): CanvasImageSource {
  if (px <= 0.12 || !supportsCanvasFilter) return cutout;
  const [base, bctx] = makeCanvas(w, h);
  bctx.drawImage(cutout, 0, 0, w, h);
  const [mask, mctx] = makeCanvas(w, h);
  mctx.filter = `blur(${px}px)`;
  mctx.drawImage(base, 0, 0);
  const [out, octx] = makeCanvas(w, h);
  octx.drawImage(base, 0, 0);
  octx.globalCompositeOperation = "destination-in";
  octx.drawImage(mask, 0, 0);
  return out;
}

/** Solid silhouette of the subject, used for the ground shadow. */
function silhouette(cutout: HTMLImageElement, w: number, h: number): HTMLCanvasElement {
  const [c, ctx] = makeCanvas(w, h);
  ctx.drawImage(cutout, 0, 0, w, h);
  ctx.globalCompositeOperation = "source-in";
  ctx.fillStyle = "#05070b";
  ctx.fillRect(0, 0, w, h);
  return c;
}

function drawCover(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  w: number,
  h: number,
  pad: number
) {
  const ir = img.naturalWidth / img.naturalHeight;
  const r = w / h;
  let dw: number;
  let dh: number;
  if (ir > r) {
    dh = h + pad * 2;
    dw = dh * ir;
  } else {
    dw = w + pad * 2;
    dh = dw / ir;
  }
  ctx.drawImage(img, (w - dw) / 2, (h - dh) / 2, dw, dh);
}

export interface CompositeOptions {
  target: HTMLCanvasElement;
  width: number;
  height: number;
  cutout: HTMLImageElement;
  bg: BgConfig;
  bgImageEl: HTMLImageElement | null;
  softness: number; // 0..100
  shadow: boolean;
}

/** Paint backdrop → shadow → feathered subject onto the target canvas. */
export function renderComposite(o: CompositeOptions) {
  const { target, width: w, height: h } = o;
  target.width = w;
  target.height = h;
  const ctx = target.getContext("2d")!;
  ctx.clearRect(0, 0, w, h);

  // ---- backdrop ----
  if (o.bg.kind === "color") {
    ctx.fillStyle = o.bg.color;
    ctx.fillRect(0, 0, w, h);
  } else if (o.bg.kind === "gradient") {
    const g = ctx.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, o.bg.from);
    g.addColorStop(1, o.bg.to);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
  } else if (o.bg.kind === "image" && o.bgImageEl) {
    const blurPx = (o.bg.blur / 100) * Math.min(w, h) * 0.045;
    ctx.save();
    if (blurPx > 0.2 && supportsCanvasFilter) ctx.filter = `blur(${blurPx}px)`;
    drawCover(ctx, o.bgImageEl, w, h, blurPx * 1.5);
    ctx.restore();
    if (o.bg.dim > 0) {
      ctx.fillStyle = `rgba(8, 9, 13, ${o.bg.dim / 100})`;
      ctx.fillRect(0, 0, w, h);
    }
  }
  // kind === "none" → keep alpha (checkerboard shows through in preview)

  const unit = Math.min(w, h);

  // ---- ground shadow ----
  if (o.shadow && o.bg.kind !== "none" && supportsCanvasFilter) {
    const sil = silhouette(o.cutout, w, h);
    ctx.save();
    ctx.filter = `blur(${Math.max(6, unit * 0.032)}px)`;
    ctx.globalAlpha = 0.42;
    ctx.drawImage(sil, 0, Math.max(4, h * 0.018));
    ctx.restore();
  }

  // ---- subject ----
  const featherPx = (o.softness / 100) * 8 * (unit / 1024);
  const subject = featherSubject(o.cutout, w, h, featherPx);
  ctx.drawImage(subject, 0, 0, w, h);
}

export function downloadCanvas(
  canvas: HTMLCanvasElement,
  filename: string,
  type: "image/png" | "image/jpeg",
  quality?: number
) {
  canvas.toBlob(
    (blob) => {
      if (!blob) return;
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 4000);
    },
    type,
    quality
  );
}

export function downloadUrl(url: string, filename: string) {
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
}

export function baseName(name: string): string {
  return name.replace(/\.[^.]+$/, "") || "photo";
}
