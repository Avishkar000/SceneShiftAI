import { useRef } from "react";
import { cn } from "@/utils/cn";
import type { Cutout, Photo, SessionItem } from "@/lib/types";
import LoadingDots3D from "./LoadingDots3D";
import { IconDownload, IconRefresh } from "./icons";

interface Props {
  photo: Photo;
  cutout: Cutout | null;
  busy: boolean;
  onReplace: (file: File) => void;
  onDownloadCutout: () => void;
  history: SessionItem[];
  onRestore: (item: SessionItem) => void;
  className?: string;
}

export default function SubjectPanel({
  photo,
  cutout,
  busy,
  onReplace,
  onDownloadCutout,
  history,
  onRestore,
  className,
}: Props) {
  const inputRef = useRef<HTMLInputElement>(null);

  return (
    <section className={cn("panel flex flex-col", className)}>
      <div className="flex items-center gap-2 border-b border-white/[0.08] px-5 py-3.5">
        <span className="text-[13px] font-medium text-white">Subject</span>
        <span className="ml-auto inline-flex items-center gap-1.5 rounded-full border border-white/12 bg-white/[0.03] px-2.5 py-0.5 text-[10.5px] text-zinc-300">
          <span
            className={cn(
              "h-1.5 w-1.5 rounded-full bg-white",
              busy ? "led-pulse" : cutout ? "opacity-100" : "opacity-35"
            )}
          />
          {busy ? "Generating" : cutout ? "Ready" : "Waiting"}
        </span>
      </div>

      <div className="flex flex-col gap-4 p-5">
        <div className="checkerboard relative flex min-h-[168px] items-center justify-center overflow-hidden rounded-xl border border-white/10">
          {busy ? (
            <div className="flex aspect-[4/3] w-full flex-col items-center justify-center gap-1 bg-black/70">
              <LoadingDots3D size={112} dotCount={110} variant="sphere" />
              <span className="text-[11px] text-zinc-400">Isolating subject…</span>
            </div>
          ) : cutout ? (
            <img
              src={cutout.url}
              alt="Cutout of the subject"
              className="pop-in max-h-56 w-auto max-w-full object-contain p-2.5"
            />
          ) : (
            <div className="aspect-[4/3]" />
          )}
        </div>

        <div className="flex items-center justify-between gap-3">
          <p className="truncate font-mono text-[11px] text-zinc-400" title={photo.name}>
            {photo.name}
          </p>
          <p className="shrink-0 font-mono text-[10.5px] text-zinc-500">
            {photo.width}×{photo.height}
          </p>
        </div>

        <div className="grid grid-cols-2 gap-2">
          <button
            onClick={() => inputRef.current?.click()}
            className="flex items-center justify-center gap-1.5 rounded-full border border-white/14 bg-white/[0.03] px-3 py-2 text-[12px] font-medium text-zinc-200 transition-colors hover:border-white/35 hover:bg-white/[0.07] hover:text-white"
          >
            <IconRefresh size={13} />
            Replace
          </button>
          <button
            onClick={onDownloadCutout}
            disabled={!cutout || busy}
            className="flex items-center justify-center gap-1.5 rounded-full border border-white/14 bg-white/[0.03] px-3 py-2 text-[12px] font-medium text-zinc-200 transition-colors hover:border-white/35 hover:bg-white/[0.07] hover:text-white disabled:pointer-events-none disabled:opacity-35"
          >
            <IconDownload size={13} />
            Cutout PNG
          </button>
        </div>

        <input
          ref={inputRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={(e) => {
            const f = e.target.files?.[0];
            if (f) onReplace(f);
            e.target.value = "";
          }}
        />

        {history.length > 1 && (
          <div className="border-t border-white/[0.08] pt-4">
            <p className="label-tech mb-2.5">Recent cutouts</p>
            <div className="flex flex-wrap gap-2">
              {history.map((item) => {
                const active = item.photo.url === photo.url;
                return (
                  <button
                    key={item.id}
                    onClick={() => onRestore(item)}
                    title={item.photo.name}
                    className={cn(
                      "checkerboard h-11 w-11 overflow-hidden rounded-lg border p-0.5 transition-all hover:scale-105",
                      active ? "border-white" : "border-white/12 hover:border-white/35"
                    )}
                  >
                    <img
                      src={item.cutout.url}
                      alt=""
                      className="h-full w-full object-contain"
                      draggable={false}
                    />
                  </button>
                );
              })}
            </div>
          </div>
        )}

        <div className="rounded-xl border border-white/[0.07] bg-white/[0.025] p-3.5">
          <p className="text-[12px] leading-relaxed text-zinc-400">
            Use <span className="text-zinc-200">Edge softness</span> for cleaner hair or fur outlines,
            and toggle <span className="text-zinc-200">Ground shadow</span> to seat the subject
            naturally into scenes.
          </p>
        </div>
      </div>
    </section>
  );
}
