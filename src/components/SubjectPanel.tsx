import { useRef } from "react";
import { cn } from "@/utils/cn";
import type { Cutout, Photo, SessionItem } from "@/lib/types";
import { IconDownload, IconRefresh, IconScissors } from "./icons";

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
      <div className="flex items-center gap-2 border-b border-line-soft px-4 py-3">
        <span className="label-tech !text-paper">Subject</span>
        <span
          className={cn(
            "ml-auto flex items-center gap-1.5 rounded-full border px-2 py-0.5 font-mono text-[9px] uppercase tracking-[0.14em]",
            busy
              ? "border-warn/40 text-warn"
              : cutout
                ? "border-jade-500/40 text-jade-400"
                : "border-line text-faint"
          )}
        >
          <span
            className={cn(
              "h-1 w-1 rounded-full",
              busy ? "bg-warn led-pulse" : cutout ? "bg-jade-400" : "bg-faint"
            )}
          />
          {busy ? "Cutting…" : cutout ? "Cut OK" : "Waiting"}
        </span>
      </div>

      <div className="flex flex-col gap-4 p-4">
        <div className="checkerboard relative flex items-center justify-center overflow-hidden rounded-md border border-line">
          {busy ? (
            <div className="flex aspect-[4/3] w-full flex-col items-center justify-center gap-3 text-faint">
              <IconScissors size={26} className="animate-pulse text-jade-400" />
              <span className="font-mono text-[9px] uppercase tracking-[0.18em]">Segmenting…</span>
            </div>
          ) : cutout ? (
            <img
              src={cutout.url}
              alt="Cutout of the subject"
              className="pop-in max-h-56 w-auto max-w-full object-contain p-2"
            />
          ) : (
            <div className="aspect-[4/3]" />
          )}
        </div>

        <div className="flex items-center justify-between gap-3">
          <p className="truncate font-mono text-[10px] uppercase tracking-wider text-muted" title={photo.name}>
            {photo.name}
          </p>
          <p className="shrink-0 font-mono text-[10px] tracking-wider text-faint">
            {photo.width}×{photo.height}
          </p>
        </div>

        <div className="grid grid-cols-2 gap-2">
          <button
            onClick={() => inputRef.current?.click()}
            className="flex items-center justify-center gap-1.5 rounded-lg border border-line bg-ink-850 px-3 py-2.5 text-xs font-semibold text-muted transition-all duration-200 hover:-translate-y-0.5 hover:border-jade-500/40 hover:text-jade-400"
          >
            <IconRefresh size={13} />
            Replace
          </button>
          <button
            onClick={onDownloadCutout}
            disabled={!cutout || busy}
            className="flex items-center justify-center gap-1.5 rounded-lg border border-line bg-ink-850 px-3 py-2.5 text-xs font-semibold text-muted transition-all duration-200 hover:-translate-y-0.5 hover:border-ember-500/40 hover:text-ember-400 disabled:pointer-events-none disabled:opacity-40"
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
          <div className="border-t border-line-soft pt-3.5">
            <p className="label-tech mb-2.5">Session strip</p>
            <div className="flex flex-wrap gap-1.5">
              {history.map((item) => {
                const active = item.photo.url === photo.url;
                return (
                  <button
                    key={item.id}
                    onClick={() => onRestore(item)}
                    title={item.photo.name}
                    className={cn(
                      "checkerboard h-11 w-11 overflow-hidden rounded-md border p-0.5 transition-all duration-150 hover:scale-110",
                      active ? "border-ember-500" : "border-line hover:border-ink-600"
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

        <div className="border-l-2 border-ember-500/70 bg-ember-500/5 py-2.5 pl-3 pr-2">
          <p className="text-[11px] leading-relaxed text-muted">
            <span className="font-semibold text-ember-300">Darkroom tip —</span> hair and fur clean up nicely with a
            touch of <em>Edge softness</em>; seat the subject into scenes with the{" "}
            <em>Ground shadow</em> switch.
          </p>
        </div>
      </div>
    </section>
  );
}
