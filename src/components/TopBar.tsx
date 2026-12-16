import { cn } from "@/utils/cn";
import type { EngineStatus } from "@/lib/types";
import { IconShield, IconZap, LogoMark } from "./icons";

interface Props {
  engine: EngineStatus;
  working: boolean;
  onWarmup: () => void;
  warming: boolean;
  hideWarmup?: boolean;
}

export default function TopBar({ engine, working, onWarmup, warming, hideWarmup = false }: Props) {
  const state = working
    ? { label: "Working", cls: "text-ember-400 border-ember-500/40", dot: "bg-ember-400 text-ember-400", pulse: true }
    : engine === "ready"
      ? { label: "Engine ready", cls: "text-jade-400 border-jade-500/40", dot: "bg-jade-400 text-jade-400", pulse: false }
      : engine === "loading" || warming
        ? { label: "Fetching model", cls: "text-warn border-warn/40", dot: "bg-warn text-warn", pulse: true }
        : { label: "Engine standby", cls: "text-muted border-line", dot: "bg-faint text-faint", pulse: false };

  return (
    <header className="sticky top-0 z-40 border-b border-line-soft bg-ink-950/85 backdrop-blur-sm">
      <div className="mx-auto flex h-14 w-full max-w-[1440px] items-center gap-3 px-4 sm:px-6">
        <a href="/" className="flex shrink-0 items-center gap-2.5">
          <LogoMark className="transition-transform duration-300 hover:rotate-90" />
          <span className="font-display text-lg font-bold tracking-tight text-paper">
            Scene<span className="text-ember-400">Shift</span>
          </span>
          <span className="label-tech ml-1 hidden md:inline">AI background studio</span>
        </a>

        <nav aria-label="Main navigation" className="ml-3 hidden items-center gap-4 text-xs text-muted lg:flex">
          <a href="/how-it-works" className="transition-colors hover:text-jade-400">How it works</a>
          <a href="/about" className="transition-colors hover:text-jade-400">About</a>
          <a href="/contact" className="transition-colors hover:text-jade-400">Contact</a>
        </nav>

        <div className="ml-auto flex items-center gap-2">
          <span className="hidden items-center gap-1.5 rounded-full border border-jade-500/30 bg-jade-500/5 px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.14em] text-jade-400 sm:flex">
            <IconShield size={12} />
            100% on-device
          </span>

          <span
            className={cn(
              "flex items-center gap-1.5 rounded-full border px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.14em]",
              state.cls
            )}
            title={
              engine === "idle"
                ? "The AI model (~80 MB) downloads on first use, then stays cached in your browser."
                : engine === "ready"
                  ? "Model cached locally — processing is instant."
                  : undefined
            }
          >
            <span className={cn("h-1.5 w-1.5 rounded-full", state.dot, state.pulse && "led-pulse")} />
            {state.label}
          </span>

          {!hideWarmup && engine === "idle" && !working && (
            <button
              onClick={onWarmup}
              disabled={warming}
              className="flex items-center gap-1.5 rounded-full border border-ember-500/40 bg-ember-500/10 px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.14em] text-ember-400 transition-all duration-200 hover:-translate-y-px hover:bg-ember-500/20 disabled:opacity-50"
            >
              <IconZap size={12} />
              {warming ? "Warming…" : "Warm up"}
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
