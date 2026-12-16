import { useRef, useState } from "react";
import { cn } from "@/utils/cn";
import { GRADIENTS, PAPER_COLORS, isLightHex } from "@/lib/palettes";
import type { BgConfig } from "@/lib/types";
import {
  IconCheck,
  IconCopy,
  IconDownload,
  IconEraser,
  IconFeather,
  IconGradient,
  IconImage,
  IconShadow,
  IconSwatch,
  IconUpload,
} from "./icons";

interface Props {
  bg: BgConfig;
  setBg: (bg: BgConfig) => void;
  softness: number;
  setSoftness: (v: number) => void;
  shadow: boolean;
  setShadow: (v: boolean) => void;
  canExport: boolean;
  onExportPng: () => void;
  onExportJpg: () => void;
  onCopy: () => void;
  recentColors: string[];
  className?: string;
}

const MODES = [
  { id: "color", label: "Paper", icon: IconSwatch },
  { id: "gradient", label: "Gradient", icon: IconGradient },
  { id: "image", label: "Scene", icon: IconImage },
  { id: "none", label: "None", icon: IconEraser },
] as const;

function Slider({
  label,
  icon,
  value,
  onChange,
  display,
}: {
  label: string;
  icon?: React.ReactNode;
  value: number;
  onChange: (v: number) => void;
  display: string;
}) {
  return (
    <label className="block">
      <span className="mb-1 flex items-center justify-between">
        <span className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.16em] text-muted">
          {icon}
          {label}
        </span>
        <span className="font-mono text-[11px] text-ember-300">{display}</span>
      </span>
      <input
        type="range"
        min={0}
        max={100}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        style={{ ["--fill" as string]: `${value}%` }}
      />
    </label>
  );
}

export default function BackdropPanel({
  bg,
  setBg,
  softness,
  setSoftness,
  shadow,
  setShadow,
  canExport,
  onExportPng,
  onExportJpg,
  onCopy,
  recentColors,
  className,
}: Props) {
  const sceneInputRef = useRef<HTMLInputElement>(null);
  const [hexDraft, setHexDraft] = useState("");
  const [sceneDragging, setSceneDragging] = useState(false);

  const pickColor = (hex: string) => setBg({ kind: "color", color: hex });

  const commitHex = () => {
    const v = hexDraft.trim();
    if (/^#?[0-9a-fA-F]{6}$/.test(v)) pickColor(v.startsWith("#") ? v : `#${v}`);
  };

  const onSceneFile = (file: File) => {
    if (!file.type.startsWith("image/")) return;
    const reader = new FileReader();
    reader.onload = () =>
      setBg({ kind: "image", dataUrl: String(reader.result), blur: 24, dim: 18 });
    reader.readAsDataURL(file);
  };

  return (
    <section className={cn("panel flex flex-col", className)}>
      <div className="border-b border-line-soft px-4 py-3">
        <span className="label-tech !text-paper">Backdrop</span>
      </div>

      <div className="flex flex-col gap-5 p-4">
        {/* mode switch */}
        <div className="grid grid-cols-4 gap-1 rounded-lg border border-line bg-ink-950/60 p-1">
          {MODES.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              onClick={() => {
                if (id === "color") pickColor(bg.kind === "color" ? bg.color : PAPER_COLORS[7].hex);
                else if (id === "gradient")
                  setBg({ kind: "gradient", from: GRADIENTS[0].from, to: GRADIENTS[0].to, name: GRADIENTS[0].name });
                else if (id === "none") setBg({ kind: "none" });
                else if (id === "image" && bg.kind !== "image") sceneInputRef.current?.click();
              }}
              className={cn(
                "flex flex-col items-center gap-1 rounded-md px-1 py-2 font-mono text-[9px] uppercase tracking-wider transition-all duration-200",
                bg.kind === id
                  ? "bg-ink-800 text-ember-400 shadow-[0_0_0_1px_var(--color-ink-600)]"
                  : "text-faint hover:bg-ink-850 hover:text-muted"
              )}
            >
              <Icon size={15} />
              {label}
            </button>
          ))}
        </div>

        {/* -------- paper colors -------- */}
        {bg.kind === "color" && (
          <div className="space-y-3.5">
            <div className="grid grid-cols-6 gap-2">
              {PAPER_COLORS.map((c) => {
                const active = bg.color.toLowerCase() === c.hex.toLowerCase();
                return (
                  <button
                    key={c.hex}
                    title={c.name}
                    aria-label={c.name}
                    onClick={() => pickColor(c.hex)}
                    className={cn(
                      "relative aspect-square rounded-md border border-black/30 transition-all duration-150 hover:scale-110 hover:shadow-lg",
                      active && "scale-105 ring-2 ring-paper ring-offset-2 ring-offset-ink-900"
                    )}
                    style={{ background: c.hex }}
                  >
                    {active && (
                      <span
                        className={cn(
                          "absolute inset-0 flex items-center justify-center",
                          isLightHex(c.hex) ? "text-ink-950" : "text-paper"
                        )}
                      >
                        <IconCheck size={13} />
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            <div className="flex items-center gap-2">
              <input
                type="color"
                value={bg.color}
                onChange={(e) => pickColor(e.target.value)}
                className="h-9 w-11 shrink-0 rounded-lg"
                aria-label="Custom color"
              />
              <input
                type="text"
                value={hexDraft || bg.color.toUpperCase()}
                onChange={(e) => setHexDraft(e.target.value)}
                onBlur={() => {
                  commitHex();
                  setHexDraft("");
                }}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    commitHex();
                    setHexDraft("");
                  }
                }}
                onFocus={(e) => {
                  setHexDraft(bg.color.toUpperCase());
                  e.target.select();
                }}
                className="w-full rounded-md border border-line bg-ink-950/60 px-3 py-2 font-mono text-xs uppercase tracking-wider text-paper placeholder:text-faint focus:border-ember-500/60"
                placeholder="#1B2A52"
                maxLength={7}
              />
            </div>

            {recentColors.length > 0 && (
              <div className="flex items-center gap-1.5">
                <span className="label-tech mr-1">Recent</span>
                {recentColors.map((c) => (
                  <button
                    key={c}
                    onClick={() => pickColor(c)}
                    title={c}
                    className="h-5 w-5 rounded border border-black/30 transition-transform hover:scale-125"
                    style={{ background: c }}
                  />
                ))}
              </div>
            )}
          </div>
        )}

        {/* -------- gradients -------- */}
        {bg.kind === "gradient" && (
          <div className="grid grid-cols-3 gap-2">
            {GRADIENTS.map((g) => {
              const active = bg.name === g.name;
              return (
                <button
                  key={g.name}
                  onClick={() => setBg({ kind: "gradient", from: g.from, to: g.to, name: g.name })}
                  className={cn(
                    "group relative h-16 overflow-hidden rounded-md border border-black/30 transition-all duration-150 hover:scale-[1.04]",
                    active && "ring-2 ring-paper ring-offset-2 ring-offset-ink-900"
                  )}
                  style={{ background: `linear-gradient(180deg, ${g.from}, ${g.to})` }}
                >
                  <span className="absolute inset-x-0 bottom-0 bg-ink-950/55 px-1.5 py-0.5 text-left font-mono text-[8.5px] uppercase tracking-wider text-paper/90">
                    {g.name}
                  </span>
                </button>
              );
            })}
          </div>
        )}

        {/* -------- scene image -------- */}
        {bg.kind === "image" && (
          <div className="space-y-4">
            <div
              onDragOver={(e) => {
                e.preventDefault();
                setSceneDragging(true);
              }}
              onDragLeave={() => setSceneDragging(false)}
              onDrop={(e) => {
                e.preventDefault();
                setSceneDragging(false);
                const f = Array.from(e.dataTransfer.files).find((f) => f.type.startsWith("image/"));
                if (f) onSceneFile(f);
              }}
              className={cn(
                "relative h-28 overflow-hidden rounded-md border transition-all",
                sceneDragging ? "border-ember-500" : "border-line"
              )}
            >
              <img src={bg.dataUrl} alt="Scene backdrop" className="h-full w-full object-cover" />
              <button
                onClick={() => sceneInputRef.current?.click()}
                className="absolute bottom-2 right-2 flex items-center gap-1.5 rounded-md bg-ink-950/85 px-2.5 py-1.5 font-mono text-[9px] uppercase tracking-wider text-paper backdrop-blur-sm transition-colors hover:text-ember-400"
              >
                <IconUpload size={11} />
                Replace
              </button>
            </div>
            <Slider
              label="Lens blur"
              value={bg.blur}
              onChange={(v) => setBg({ ...bg, blur: v })}
              display={`${Math.round((bg.blur / 100) * 24)}px`}
            />
            <Slider
              label="Dim"
              value={bg.dim}
              onChange={(v) => setBg({ ...bg, dim: v })}
              display={`${bg.dim}%`}
            />
          </div>
        )}

        {/* -------- none -------- */}
        {bg.kind === "none" && (
          <div className="flex items-center gap-3 rounded-md border border-line bg-ink-950/50 p-3">
            <span className="checkerboard h-10 w-10 shrink-0 rounded-md border border-line" />
            <p className="text-xs leading-relaxed text-muted">
              Transparent backdrop — export as <span className="font-semibold text-paper">PNG</span> to keep the true
              alpha channel.
            </p>
          </div>
        )}

        <input
          ref={sceneInputRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={(e) => {
            const f = e.target.files?.[0];
            if (f) onSceneFile(f);
            e.target.value = "";
          }}
        />

        {/* -------- refine -------- */}
        <div className="space-y-4 border-t border-line-soft pt-4">
          <p className="label-tech">Refine</p>
          <Slider
            label="Edge softness"
            icon={<IconFeather size={12} />}
            value={softness}
            onChange={setSoftness}
            display={softness === 0 ? "crisp" : `${softness}%`}
          />
          <button
            onClick={() => setShadow(!shadow)}
            className="flex w-full items-center justify-between rounded-md border border-line bg-ink-950/50 px-3 py-2.5 transition-colors hover:border-ink-600"
          >
            <span className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.16em] text-muted">
              <IconShadow size={14} />
              Ground shadow
            </span>
            <span
              className={cn(
                "relative h-5 w-9 rounded-full transition-colors duration-200",
                shadow ? "bg-ember-500" : "bg-ink-700"
              )}
            >
              <span
                className={cn(
                  "absolute top-0.5 h-4 w-4 rounded-full bg-paper shadow transition-all duration-200",
                  shadow ? "left-[18px]" : "left-0.5"
                )}
              />
            </span>
          </button>
        </div>

        {/* -------- export -------- */}
        <div className="space-y-2 border-t border-line-soft pt-4">
          <p className="label-tech">Export</p>
          <button
            onClick={onExportPng}
            disabled={!canExport}
            className="flex w-full items-center justify-center gap-2 rounded-lg bg-ember-500 px-4 py-3 text-sm font-bold text-[#1a0d06] shadow-[0_10px_28px_-10px_rgba(255,107,53,0.8)] transition-all duration-200 hover:-translate-y-0.5 hover:bg-ember-400 active:translate-y-0 disabled:pointer-events-none disabled:opacity-40"
          >
            <IconDownload size={16} />
            Download PNG
          </button>
          <div className="grid grid-cols-2 gap-2">
            <button
              onClick={onExportJpg}
              disabled={!canExport}
              className="flex items-center justify-center gap-1.5 rounded-lg border border-line bg-ink-850 px-3 py-2.5 text-xs font-semibold text-muted transition-all duration-200 hover:-translate-y-0.5 hover:border-ink-600 hover:text-paper disabled:pointer-events-none disabled:opacity-40"
            >
              <IconDownload size={13} />
              JPG
            </button>
            <button
              onClick={onCopy}
              disabled={!canExport}
              className="flex items-center justify-center gap-1.5 rounded-lg border border-line bg-ink-850 px-3 py-2.5 text-xs font-semibold text-muted transition-all duration-200 hover:-translate-y-0.5 hover:border-ink-600 hover:text-paper disabled:pointer-events-none disabled:opacity-40"
            >
              <IconCopy size={13} />
              Copy
            </button>
          </div>
          <p className="text-[11px] leading-relaxed text-faint">
            PNG keeps transparency when the backdrop is None. JPG flattens onto paper white.
          </p>
        </div>
      </div>
    </section>
  );
}
