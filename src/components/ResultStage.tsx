import { useEffect, useRef, useState, type DragEvent, type RefObject } from "react";
import { cn } from "@/utils/cn";
import { renderComposite } from "@/lib/imaging";
import type { BgConfig, Cutout, Photo, RunProgress } from "@/lib/types";
import LoadingDots3D from "./LoadingDots3D";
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
      <div className="flex flex-wrap items-center gap-2.5 border-b border-white/[0.08] px-5 py-3.5">
        <span className="text-[13px] font-medium text-white">Result</span>
        <span className="rounded-full border border-white/12 bg-white/[0.03] px-2.5 py-0.5 font-mono text-[10.5px] text-zinc-400">
          {photo.width}×{photo.height}
        </span>
        <span className="rounded-full border border-white/12 bg-white/[0.03] px-2.5 py-0.5 text-[11px] text-zinc-300">
          {BG_LABEL[bg.kind]}
        </span>

        <button
          onClick={() => setCompare(!compare)}
          disabled={!ready}
          className={cn(
            "ml-auto inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-[12px] font-medium transition-colors",
            compare
              ? "border-white bg-white text-black"
              : "border-white/16 bg-transparent text-zinc-300 hover:border-white/40 hover:text-white",
            !ready && "pointer-events-none opacity-35"
          )}
        >
          <IconCompare size={13} />
          Compare
        </button>
      </div>

      {/* stage */}
      <div
        className={cn(
          "relative flex min-h-[380px] flex-1 items-center justify-center overflow-hidden p-5 sm:p-7 lg:min-h-[480px]",
          dragging && "bg-white/[0.04]"
        )}
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={handleDrop}
      >
        {dragging && (
          <div className="pointer-events-none absolute inset-4 z-30 flex items-center justify-center rounded-xl border border-white/50 bg-black/80 backdrop-blur-sm">
            <p className="text-[16px] font-medium text-white">Drop to replace photo</p>
          </div>
        )}

        {/* ---------- processing / generating: smooth 3D white dots sphere overlay ---------- */}
        {busy && (
          <div className="relative flex w-full max-w-2xl flex-col items-center justify-center overflow-hidden rounded-xl border border-white/10 bg-[#050506]">
            {/* Faint blurred source photo behind the 3D dot loader */}
            <img
              src={photo.url}
              alt="Processing"
              className="max-h-[54vh] w-auto max-w-full rounded-xl object-contain opacity-25 blur-[2px] grayscale"
              draggable={false}
            />

            <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/45 p-6 backdrop-blur-[1px]">
              <LoadingDots3D size={210} dotCount={220} variant="sphere" />

              <div className="mt-2 w-full max-w-xs text-center">
                <div className="flex items-center justify-between text-[12px]">
                  <span className="font-medium text-white">
                    {progress?.label ?? "Generating cutout…"}
                  </span>
                  <span className="font-mono text-zinc-300">{progress?.pct ?? 0}%</span>
                </div>

                <div className="relative mt-2.5 h-[2px] w-full overflow-hidden rounded-full bg-white/15">
                  <div
                    className="shimmer-bar relative h-full overflow-hidden rounded-full bg-white transition-[width] duration-300"
                    style={{ width: `${Math.max(4, progress?.pct ?? 0)}%` }}
                  />
                </div>

                <p className="mt-2.5 text-[11px] text-zinc-500">
                  On-device ISNet model · cached locally after first run
                </p>
              </div>
            </div>
          </div>
        )}

        {/* ---------- error ---------- */}
        {!busy && error && (
          <div className="max-w-sm rounded-2xl border border-white/14 bg-[#0a0a0c] p-6 text-center">
            <p className="text-[16px] font-medium text-white">Processing paused</p>
            <p className="mt-2 text-[13.5px] leading-relaxed text-zinc-400">{error}</p>
            <button
              onClick={onRetry}
              className="mt-5 inline-flex items-center gap-2 rounded-full bg-white px-5 py-2 text-[13px] font-medium text-black transition-colors hover:bg-zinc-200"
            >
              <IconRefresh size={14} />
              Try again
            </button>
          </div>
        )}

        {/* ---------- ready / compare view ---------- */}
        {!busy && !error && ready && (
          <div
            ref={wrapRef}
            className={cn(
              "relative inline-block max-w-full select-none",
              bg.kind === "none" && !compare && "checkerboard rounded-xl"
            )}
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
                className="block max-h-[58vh] w-auto max-w-full rounded-xl"
                draggable={false}
              />
            )}
            <canvas
              ref={canvasRef}
              key={cutout?.url}
              className={cn(
                "pop-in rounded-xl border border-white/10 shadow-[0_24px_64px_-20px_rgba(0,0,0,0.9)]",
                compare ? "absolute inset-0 h-full w-full" : "block max-h-[58vh] w-auto max-w-full",
                bg.kind === "none" && "checkerboard"
              )}
              style={compare ? { clipPath: `inset(0 ${100 - pos}% 0 0)` } : undefined}
            />
            {compare && (
              <>
                <span className="absolute left-3 top-3 rounded-full border border-white/15 bg-black/80 px-2.5 py-0.5 text-[10.5px] font-medium text-zinc-200 backdrop-blur-sm">
                  Original
                </span>
                <span className="absolute right-3 top-3 rounded-full bg-white px-2.5 py-0.5 text-[10.5px] font-medium text-black">
                  Result
                </span>
                <div
                  className="absolute bottom-0 top-0 z-10 w-px bg-white/90"
                  style={{ left: `${pos}%` }}
                >
                  <span className="absolute left-1/2 top-1/2 flex h-9 w-9 -translate-x-1/2 -translate-y-1/2 cursor-ew-resize items-center justify-center rounded-full border border-white/40 bg-black/90 text-white shadow-xl transition-transform hover:scale-110">
                    <IconCompare size={14} />
                  </span>
                </div>
              </>
            )}
          </div>
        )}
      </div>

      {/* footer */}
      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 border-t border-white/[0.08] px-5 py-3">
        <p className="truncate font-mono text-[11px] text-zinc-500" title={photo.name}>
          {photo.name}
        </p>
        <p className="ml-auto hidden text-[11.5px] text-zinc-500 sm:block">
          Drag another photo onto the stage to replace
        </p>
      </div>
    </section>
  );
}
