import { cn } from "@/utils/cn";
import type { EngineStatus } from "@/lib/types";
import { IconArrowUpRight, LogoMark } from "./icons";

interface Props {
  engine: EngineStatus;
  working: boolean;
  onWarmup: () => void;
  warming: boolean;
  hideWarmup?: boolean;
  onOpenStudio?: () => void;
}

export default function TopBar({
  engine,
  working,
  onWarmup,
  warming,
  hideWarmup = false,
  onOpenStudio,
}: Props) {
  const stateLabel = working
    ? "Processing"
    : engine === "ready"
      ? "Ready"
      : engine === "loading" || warming
        ? "Loading model"
        : "On-device";

  return (
    <header className="sticky top-0 z-40 border-b border-white/[0.06] bg-black/78 backdrop-blur-md">
      <div className="mx-auto flex h-16 w-full max-w-[1440px] items-center gap-4 px-5 sm:px-8 lg:gap-6">
        <a
          href="/"
          className="flex shrink-0 items-center gap-2.5 whitespace-nowrap text-white transition-opacity hover:opacity-85"
        >
          <LogoMark size={20} />
          <span className="text-[15px] font-semibold tracking-[-0.02em] text-white">
            SceneShift
          </span>
        </a>

        <nav
          aria-label="Main navigation"
          className="hidden items-center gap-6 whitespace-nowrap text-[13.5px] font-normal text-zinc-400 lg:flex"
        >
          <a href="/#studio" className="transition-colors hover:text-white">
            Studio
          </a>
          <a href="/#showcase" className="transition-colors hover:text-white">
            Preview
          </a>
          <a href="/how-it-works" className="transition-colors hover:text-white">
            How it works
          </a>
          <a href="/guides" className="transition-colors hover:text-white">
            Guides
          </a>
          <a href="/about" className="transition-colors hover:text-white">
            About
          </a>
          <a href="/contact" className="transition-colors hover:text-white">
            Contact
          </a>
        </nav>

        <div className="ml-auto flex shrink-0 items-center gap-2 sm:gap-2.5">
          {/* Subtle status indicator with smooth white dot pulse */}
          <span
            className="hidden shrink-0 items-center gap-2 whitespace-nowrap rounded-full border border-white/12 bg-white/[0.03] px-3 py-1.5 text-[12px] text-zinc-300 sm:inline-flex"
            title={
              engine === "idle"
                ? "The AI segmentation model downloads locally on first run, then stays cached."
                : engine === "ready"
                  ? "Model cached locally — cuts run directly in your browser."
                  : undefined
            }
          >
            <span
              className={cn(
                "h-1.5 w-1.5 shrink-0 rounded-full bg-white",
                working || engine === "loading" || warming ? "led-pulse" : engine === "ready" ? "opacity-100" : "opacity-45"
              )}
            />
            {stateLabel}
          </span>

          {!hideWarmup && engine === "idle" && !working && (
            <button
              onClick={onWarmup}
              disabled={warming}
              className="shrink-0 whitespace-nowrap rounded-full border border-white/18 bg-transparent px-4 py-1.5 text-[13px] font-medium text-white transition-colors hover:border-white/35 hover:bg-white/[0.06] disabled:opacity-45"
            >
              {warming ? "Loading…" : "Warm up"}
            </button>
          )}

          {onOpenStudio ? (
            <button
              onClick={onOpenStudio}
              className="inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-full bg-white px-4 py-1.5 text-[13px] font-medium text-black transition-colors hover:bg-zinc-200"
            >
              Upload photo
              <IconArrowUpRight size={13} />
            </button>
          ) : (
            <a
              href="/#studio"
              className="inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-full bg-white px-4 py-1.5 text-[13px] font-medium text-black transition-colors hover:bg-zinc-200"
            >
              Open studio
              <IconArrowUpRight size={13} />
            </a>
          )}
        </div>
      </div>
    </header>
  );
}
