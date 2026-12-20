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
        <span className="flex items-center gap-1.5 text-[12px] text-zinc-400">
          {icon}
          {label}
        </span>
        <span className="font-mono text-[11px] text-zinc-200">{display}</span>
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
      <div className="border-b border-white/[0.08] px-5 py-3.5">
        <span className="text-[13px] font-medium text-white">Backdrop</span>
      </div>

      <div className="flex flex-col gap-5 p-5">
        {/* Clean pill mode switcher */}
        <div className="grid grid-cols-4 gap-1 rounded-full border border-white/10 bg-white/[0.03] p-1">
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
                "flex flex-col items-center gap-0.5 rounded-full px-1 py-1.5 text-[10px] font-medium transition-colors",
                bg.kind === id
                  ? "bg-white text-black"
                  : "text-zinc-400 hover:text-white"
              )}
            >
              <Icon size={13} />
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
                      "relative aspect-square rounded-lg border border-white/15 transition-transform duration-150 hover:scale-110",
                      active && "scale-105 ring-2 ring-white ring-offset-2 ring-offset-black"
                    )}
                    style={{ background: c.hex }}
                  >
                    {active && (
                      <span
                        className={cn(
                          "absolute inset-0 flex items-center justify-center",
                          isLightHex(c.hex) ? "text-black" : "text-white"
                        )}
                      >
                        <IconCheck size={12} />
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
                className="w-full rounded-lg border border-white/12 bg-black px-3 py-2 font-mono text-xs uppercase tracking-wider text-white placeholder:text-zinc-600 focus:border-white/40"
                placeholder="#1B2A52"
                maxLength={7}
              />
            </div>

            {recentColors.length > 0 && (
              <div className="flex items-center gap-1.5">
                <span className="mr-1 text-[11px] text-zinc-500">Recent</span>
                {recentColors.map((c) => (
                  <button
                    key={c}
                    onClick={() => pickColor(c)}
                    title={c}
                    className="h-5 w-5 rounded border border-white/20 transition-transform hover:scale-125"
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
                    "group relative h-16 overflow-hidden rounded-lg border border-white/12 transition-transform hover:scale-[1.03]",
                    active && "ring-2 ring-white ring-offset-2 ring-offset-black"
                  )}
                  style={{ background: `linear-gradient(180deg, ${g.from}, ${g.to})` }}
                >
                  <span className="absolute inset-x-0 bottom-0 bg-black/60 px-1.5 py-0.5 text-left text-[9.5px] font-medium text-white">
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
                "relative h-28 overflow-hidden rounded-xl border transition-all",
                sceneDragging ? "border-white" : "border-white/14"
              )}
            >
              <img src={bg.dataUrl} alt="Scene backdrop" className="h-full w-full object-cover" />
              <button
                onClick={() => sceneInputRef.current?.click()}
                className="absolute bottom-2 right-2 inline-flex items-center gap-1.5 rounded-full bg-black/85 px-3 py-1 text-[10.5px] font-medium text-white backdrop-blur-sm transition-colors hover:bg-zinc-900"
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
          <div className="flex items-center gap-3 rounded-xl border border-white/10 bg-white/[0.02] p-3.5">
            <span className="checkerboard h-10 w-10 shrink-0 rounded-lg border border-white/15" />
            <p className="text-[12px] leading-relaxed text-zinc-400">
              Transparent backdrop. Export as <span className="font-medium text-white">PNG</span> to keep
              full alpha transparency.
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
        <div className="space-y-4 border-t border-white/[0.08] pt-4">
          <p className="label-tech">Refine</p>
          <Slider
            label="Edge softness"
            icon={<IconFeather size={12} />}
            value={softness}
            onChange={setSoftness}
            display={softness === 0 ? "Crisp" : `${softness}%`}
          />
          <button
            onClick={() => setShadow(!shadow)}
            className="flex w-full items-center justify-between rounded-xl border border-white/10 bg-white/[0.025] px-3.5 py-2.5 transition-colors hover:border-white/25"
          >
            <span className="flex items-center gap-2 text-[12px] text-zinc-300">
              <IconShadow size={14} />
              Ground shadow
            </span>
            <span
              className={cn(
                "relative h-5 w-9 rounded-full transition-colors duration-200",
                shadow ? "bg-white" : "bg-zinc-700"
              )}
            >
              <span
                className={cn(
                  "absolute top-0.5 h-4 w-4 rounded-full shadow transition-all duration-200",
                  shadow ? "left-[18px] bg-black" : "left-0.5 bg-zinc-200"
                )}
              />
            </span>
          </button>
        </div>

        {/* -------- export -------- */}
        <div className="space-y-2.5 border-t border-white/[0.08] pt-4">
          <p className="label-tech">Export</p>
          <button
            onClick={onExportPng}
            disabled={!canExport}
            className="flex w-full items-center justify-center gap-2 rounded-full bg-white px-4 py-2.5 text-[13.5px] font-medium text-black transition-colors hover:bg-zinc-200 disabled:pointer-events-none disabled:opacity-35"
          >
            <IconDownload size={15} />
            Download PNG
          </button>
          <div className="grid grid-cols-2 gap-2">
            <button
              onClick={onExportJpg}
              disabled={!canExport}
              className="flex items-center justify-center gap-1.5 rounded-full border border-white/14 bg-transparent px-3 py-2 text-[12.5px] font-medium text-zinc-200 transition-colors hover:border-white/35 hover:text-white disabled:pointer-events-none disabled:opacity-35"
            >
              <IconDownload size={13} />
              JPG
            </button>
            <button
              onClick={onCopy}
              disabled={!canExport}
              className="flex items-center justify-center gap-1.5 rounded-full border border-white/14 bg-transparent px-3 py-2 text-[12.5px] font-medium text-zinc-200 transition-colors hover:border-white/35 hover:text-white disabled:pointer-events-none disabled:opacity-35"
            >
              <IconCopy size={13} />
              Copy
            </button>
          </div>
          <p className="text-[11px] leading-relaxed text-zinc-500">
            PNG preserves alpha when backdrop is None. JPG flattens onto white.
          </p>
        </div>
      </div>
    </section>
  );
}
