import { useEffect, useRef, useState, type DragEvent, type RefObject } from "react";
import { cn } from "@/utils/cn";
import { renderComposite } from "@/lib/imaging";
import type { BgConfig, Cutout, Photo, RunProgress } from "@/lib/types";
import { IconCompare, IconRefresh } from "./icons";

interface Props {
  photo: Photo;
  cutout: Cutout | null;
  cutoutImg: HTMLImageElement | null;
  busy: boolean;
  progress: RunProgress | null;
  error: string | null;
  bg: BgConfig;
  bgImageEl: HTMLImageElement | null;
  softness: number;
  shadow: boolean;
  compare: boolean;
  setCompare: (v: boolean) => void;
  canvasRef: RefObject<HTMLCanvasElement | null>;
  onRetry: () => void;
  onDropFile: (file: File) => void;
  className?: string;
}

const BG_LABEL: Record<BgConfig["kind"], string> = {
  color: "Paper",
  gradient: "Gradient",
  image: "Scene",
  none: "Transparent",
};

export default function ResultStage({
  photo,
  cutout,
  cutoutImg,
  busy,
  progress,
  error,
  bg,
  bgImageEl,
  softness,
  shadow,
  compare,
  setCompare,
  canvasRef,
  onRetry,
  onDropFile,
  className,
}: Props) {
  const [dragging, setDragging] = useState(false);
  const [pos, setPos] = useState(50);
  const wrapRef = useRef<HTMLDivElement>(null);
  const rafRef = useRef(0);

  // Redraw the composite whenever any ingredient changes (rAF-debounced).
  useEffect(() => {
    if (!cutoutImg) return;
    cancelAnimationFrame(rafRef.current);
    rafRef.current = requestAnimationFrame(() => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      renderComposite({
        target: canvas,
        width: photo.width,
        height: photo.height,
        cutout: cutoutImg,
        bg,
        bgImageEl,
        softness,
        shadow,
      });
    });
    return () => cancelAnimationFrame(rafRef.current);
  }, [cutoutImg, photo, bg, bgImageEl, softness, shadow, canvasRef]);

  const updatePos = (clientX: number) => {
    const el = wrapRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    setPos(Math.min(100, Math.max(0, ((clientX - rect.left) / rect.width) * 100)));
  };

  const handleDrop = (e: DragEvent) => {
    e.preventDefault();
    setDragging(false);
    const file = Array.from(e.dataTransfer.files).find((f) => f.type.startsWith("image/"));
    if (file) onDropFile(file);
  };

  const ready = !!cutout && !busy && !error;

  return (
    <section className={cn("panel flex min-w-0 flex-col", className)}>
      {/* header */}
      <div className="flex flex-wrap items-center gap-2 border-b border-line-soft px-4 py-3">
        <span className="label-tech !text-paper">Result</span>
        <span className="rounded-full border border-line bg-ink-850 px-2 py-0.5 font-mono text-[10px] tracking-wider text-muted">
          {photo.width}×{photo.height}
        </span>
        <span
          className={cn(
            "rounded-full border px-2 py-0.5 font-mono text-[10px] uppercase tracking-wider",
            bg.kind === "none" ? "border-line text-faint" : "border-ember-500/40 bg-ember-500/10 text-ember-400"
          )}
        >
          {BG_LABEL[bg.kind]}
        </span>

        <button
          onClick={() => setCompare(!compare)}
          disabled={!ready}
          className={cn(
            "ml-auto flex items-center gap-1.5 rounded-md border px-2.5 py-1.5 font-mono text-[10px] uppercase tracking-[0.14em] transition-all duration-200",
            compare
              ? "border-jade-500/50 bg-jade-500/10 text-jade-400"
              : "border-line bg-ink-850 text-muted hover:border-jade-500/40 hover:text-jade-400",
            !ready && "pointer-events-none opacity-40"
          )}
        >
          <IconCompare size={13} />
          Compare
        </button>
      </div>

      {/* stage */}
      <div
        className={cn(
          "relative flex min-h-[360px] flex-1 items-center justify-center overflow-hidden p-4 sm:p-6 lg:min-h-[460px]",
          dragging && "bg-ember-500/5"
        )}
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={handleDrop}
      >
        {dragging && (
          <div className="pointer-events-none absolute inset-3 z-30 flex items-center justify-center rounded-lg border-2 border-dashed border-ember-500 bg-ink-950/70">
            <p className="font-display text-xl font-bold text-ember-400">Drop to replace the subject</p>
          </div>
        )}

        {/* ---------- processing ---------- */}
        {busy && (
          <div className="relative inline-block max-w-full">
            <img
              src={photo.url}
              alt="Processing"
              className="max-h-[54vh] w-auto max-w-full rounded-md opacity-90 saturate-[0.65]"
              draggable={false}
            />
            <div className="pointer-events-none absolute inset-0 overflow-hidden rounded-md">
              <div className="absolute inset-0 bg-[linear-gradient(rgba(62,216,195,0.05)_1px,transparent_1px),linear-gradient(90deg,rgba(62,216,195,0.05)_1px,transparent_1px)] bg-[size:22px_22px]" />
              <div className="scanline" />
              {["left-2 top-2 border-l-2 border-t-2", "right-2 top-2 border-r-2 border-t-2", "bottom-2 left-2 border-b-2 border-l-2", "bottom-2 right-2 border-b-2 border-r-2"].map((c) => (
                <span key={c} className={cn("absolute h-5 w-5 border-jade-400/80", c)} />
              ))}
            </div>
            <div className="absolute inset-x-3 bottom-3 rounded-md border border-line bg-ink-950/90 px-3.5 py-2.5 backdrop-blur-sm">
              <div className="flex items-center justify-between gap-4">
                <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-jade-400">
                  {progress?.label ?? "Starting engine"}
                </span>
                <span className="font-mono text-[11px] font-bold text-paper">{progress?.pct ?? 0}%</span>
              </div>
              <div className="mt-2 h-1 overflow-hidden rounded-full bg-ink-700">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-jade-500 to-jade-300 transition-[width] duration-300"
                  style={{ width: `${progress?.pct ?? 0}%` }}
                />
              </div>
              <p className="mt-1.5 font-mono text-[9px] uppercase tracking-[0.14em] text-faint">
                ISNet · ONNX Runtime WASM · first run downloads the model, then it's cached
              </p>
            </div>
          </div>
        )}

        {/* ---------- error ---------- */}
        {!busy && error && (
          <div className="max-w-sm rounded-lg border border-bad/40 bg-bad/10 p-5 text-center">
            <p className="font-display text-lg font-bold text-bad">The engine stalled</p>
            <p className="mt-1.5 text-sm leading-relaxed text-muted">{error}</p>
            <button
              onClick={onRetry}
              className="mt-4 inline-flex items-center gap-2 rounded-md bg-bad/80 px-4 py-2 text-sm font-semibold text-ink-950 transition-colors hover:bg-bad"
            >
              <IconRefresh size={14} />
              Retry
            </button>
          </div>
        )}

        {/* ---------- compare view ---------- */}
        {!busy && !error && ready && (
          <div
            ref={wrapRef}
            className={cn("relative inline-block max-w-full select-none", bg.kind === "none" && !compare && "checkerboard rounded-md")}
            style={{ touchAction: compare ? "none" : undefined }}
            onPointerDown={(e) => {
              if (!compare) return;
              (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
              updatePos(e.clientX);
            }}
            onPointerMove={(e) => {
              if (!compare) return;
              if (e.buttons & 1) updatePos(e.clientX);
            }}
          >
            {compare && (
              <img
                src={photo.url}
                alt="Original"
                className="block max-h-[56vh] w-auto max-w-full rounded-md"
                draggable={false}
              />
            )}
            <canvas
              ref={canvasRef}
              key={cutout?.url}
              className={cn(
                "pop-in rounded-md shadow-[0_24px_60px_-24px_rgba(0,0,0,0.9)]",
                compare ? "absolute inset-0 h-full w-full" : "block max-h-[56vh] w-auto max-w-full",
                bg.kind === "none" && "checkerboard"
              )}
              style={compare ? { clipPath: `inset(0 ${100 - pos}% 0 0)` } : undefined}
            />
            {compare && (
              <>
                <span className="absolute left-2.5 top-2.5 rounded bg-ink-950/80 px-2 py-0.5 font-mono text-[9px] uppercase tracking-[0.16em] text-muted">
                  Original
                </span>
                <span className="absolute right-2.5 top-2.5 rounded bg-ember-500/90 px-2 py-0.5 font-mono text-[9px] uppercase tracking-[0.16em] text-[#1a0d06]">
                  Result
                </span>
                <div
                  className="absolute bottom-0 top-0 z-10 w-px bg-paper/90 shadow-[0_0_12px_rgba(237,238,232,0.5)]"
                  style={{ left: `${pos}%` }}
                >
                  <span className="absolute left-1/2 top-1/2 flex h-9 w-9 -translate-x-1/2 -translate-y-1/2 cursor-ew-resize items-center justify-center rounded-full border border-paper/50 bg-ink-950/90 text-paper shadow-xl transition-transform hover:scale-110">
                    <IconCompare size={15} />
                  </span>
                </div>
              </>
            )}
          </div>
        )}
      </div>

      {/* footer */}
      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 border-t border-line-soft px-4 py-2.5">
        <p className="truncate font-mono text-[10px] uppercase tracking-wider text-faint" title={photo.name}>
          {photo.name}
        </p>
        <p className="ml-auto hidden font-mono text-[10px] uppercase tracking-wider text-faint sm:block">
          Tip: drag another photo anywhere on the stage to re-cut it
        </p>
      </div>
    </section>
  );
}
