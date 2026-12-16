import { useRef, useState, type DragEvent } from "react";
import { cn } from "@/utils/cn";
import { GRADIENTS, PAPER_COLORS } from "@/lib/palettes";
import { IconAperture, IconDownload, IconImage, IconShield, IconSwatch, IconUpload, IconWand } from "./icons";

interface Props {
  onFile: (file: File) => void;
  busy: boolean;
}

export default function Landing({ onFile, busy }: Props) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);

  const handleDrop = (e: DragEvent) => {
    e.preventDefault();
    setDragging(false);
    const file = Array.from(e.dataTransfer.files).find((f) => f.type.startsWith("image/"));
    if (file) onFile(file);
  };

  const loadSample = async () => {
    try {
      const res = await fetch(`${import.meta.env.BASE_URL}sample-street.jpg`);
      const blob = await res.blob();
      onFile(new File([blob], "sample-street.jpg", { type: blob.type || "image/jpeg" }));
    } catch {
      /* sample unavailable offline */
    }
  };

  return (
    <main className="mx-auto w-full max-w-[1440px] flex-1 px-4 pb-12 pt-10 sm:px-6 lg:pt-16">
      <div className="grid items-start gap-12 lg:grid-cols-[1.05fr_0.95fr] lg:gap-14">
        {/* -------- pitch -------- */}
        <div>
          <p className="rise label-tech flex items-center gap-3 !text-ember-400">
            <span className="h-px w-9 bg-ember-500" />
            Local-first image studio
          </p>

          <h1 className="rise rise-1 mt-5 font-display text-[clamp(2.7rem,6.2vw,4.8rem)] font-extrabold leading-[0.98] tracking-tight text-paper">
            Swap the{" "}
            <span className="relative inline-block text-ember-400">
              backdrop
              <svg
                className="absolute -bottom-2 left-0 w-full"
                viewBox="0 0 220 12"
                fill="none"
                preserveAspectRatio="none"
                aria-hidden
              >
                <path
                  d="M3 8.5C40 3.5 90 3 118 6c28 3 70 2.5 99-2.5"
                  stroke="var(--color-ember-500)"
                  strokeWidth="3.5"
                  strokeLinecap="round"
                  opacity="0.7"
                />
              </svg>
            </span>
            ,<br />
            keep the <span className="text-jade-400">moment</span>.
          </h1>

          <p className="rise rise-2 mt-7 max-w-[46ch] text-lg leading-relaxed text-muted">
            SceneShift cuts your subject out with an on-device neural network and re-seats them on any
            studio paper color, a gradient, or a scene you upload yourself. Nothing is uploaded anywhere —
            the darkroom is your browser tab.
          </p>

          <ul className="rise rise-3 mt-8 space-y-3.5">
            {[
              { icon: IconShield, text: "ISNet segmentation via ONNX-WASM — photos never leave this tab" },
              { icon: IconSwatch, text: "18 named studio papers, 6 gradients, or drop in your own scene" },
              { icon: IconDownload, text: "True-alpha PNG export, feathered edges & optional ground shadow" },
            ].map(({ icon: Icon, text }) => (
              <li key={text} className="group flex items-center gap-3.5 text-[15px] text-muted">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md border border-line bg-ink-850 text-ember-400 transition-all duration-300 group-hover:border-ember-500/50 group-hover:text-ember-300">
                  <Icon size={15} />
                </span>
                {text}
              </li>
            ))}
          </ul>
        </div>

        {/* -------- light table -------- */}
        <div className="rise rise-2">
          <div
            role="button"
            tabIndex={0}
            aria-label="Upload a photo"
            onClick={() => inputRef.current?.click()}
            onKeyDown={(e) => e.key === "Enter" && inputRef.current?.click()}
            onDragOver={(e) => {
              e.preventDefault();
              setDragging(true);
            }}
            onDragLeave={() => setDragging(false)}
            onDrop={handleDrop}
            className={cn(
              "group relative cursor-pointer rounded-xl border-2 border-dashed border-ink-600 bg-ink-900/70 px-8 py-14 text-center transition-all duration-300 sm:px-12 sm:py-[4.5rem]",
              "hover:border-ember-500/60 hover:bg-ink-850",
              dragging && "scale-[1.015] border-ember-500 bg-ember-500/5 shadow-[0_0_60px_-12px_rgba(255,107,53,0.4)]"
            )}
          >
            {/* corner ticks */}
            {["left-3 top-3 border-l-2 border-t-2", "right-3 top-3 border-r-2 border-t-2", "bottom-3 left-3 border-b-2 border-l-2", "bottom-3 right-3 border-b-2 border-r-2"].map(
              (c) => (
                <span key={c} className={cn("absolute h-4 w-4 border-jade-400/50 transition-colors duration-300 group-hover:border-ember-400/70", c)} />
              )
            )}

            <div className={cn("mx-auto flex h-16 w-16 items-center justify-center rounded-full border border-line bg-ink-850 text-ember-400", !dragging && "floaty")}>
              {dragging ? <IconImage size={26} /> : <IconUpload size={26} />}
            </div>

            <p className="mt-6 font-display text-2xl font-bold tracking-tight text-paper">
              {dragging ? "Release to develop" : "Drop a photo on the light table"}
            </p>
            <p className="mt-2 text-sm text-muted">JPG, PNG or WebP · processed locally, never uploaded</p>

            <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
              <span className="inline-flex items-center gap-2 rounded-lg bg-ember-500 px-4 py-2.5 text-sm font-semibold text-[#1a0d06] shadow-[0_8px_24px_-8px_rgba(255,107,53,0.7)] transition-all duration-200 group-hover:-translate-y-0.5 group-hover:bg-ember-400">
                <IconUpload size={15} />
                Browse files
              </span>
              <span className="text-xs text-faint">
                or paste with <kbd>Ctrl</kbd> <kbd>V</kbd>
              </span>
            </div>

            <input
              ref={inputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) onFile(f);
                e.target.value = "";
              }}
            />
          </div>

          {/* sample */}
          <div className="mt-4 flex flex-wrap items-center gap-3">
            <span className="label-tech">No photo handy?</span>
            <button
              onClick={loadSample}
              disabled={busy}
              className="group flex items-center gap-2.5 rounded-lg border border-line bg-ink-900 py-1.5 pl-1.5 pr-3.5 transition-all duration-200 hover:-translate-y-0.5 hover:border-jade-500/50 disabled:opacity-50"
            >
              <img
                src={`${import.meta.env.BASE_URL}sample-street.jpg`}
                alt="Sample street portrait"
                className="h-9 w-9 rounded-md object-cover"
              />
              <span className="text-sm text-muted transition-colors group-hover:text-paper">
                Try the <span className="font-semibold text-jade-400">street sample</span>
              </span>
            </button>
          </div>

          {/* backdrop wall */}
          <div className="mt-7 rounded-lg border border-line-soft bg-ink-900/70 p-4">
            <p className="label-tech mb-3 flex items-center gap-2">
              <IconAperture size={12} />
              The backdrop wall
            </p>
            <div className="flex flex-wrap gap-1.5">
              {PAPER_COLORS.map((c) => (
                <span
                  key={c.hex}
                  title={c.name}
                  className="h-6 w-6 cursor-default rounded-md border border-black/30 transition-transform duration-150 hover:scale-125 hover:shadow-lg"
                  style={{ background: c.hex }}
                />
              ))}
            </div>
            <div className="mt-2.5 flex flex-wrap gap-1.5">
              {GRADIENTS.map((g) => (
                <span
                  key={g.name}
                  title={g.name}
                  className="h-6 w-14 cursor-default rounded-md border border-black/30 transition-transform duration-150 hover:scale-110"
                  style={{ background: `linear-gradient(180deg, ${g.from}, ${g.to})` }}
                />
              ))}
              <span className="flex h-6 items-center gap-1.5 rounded-md border border-dashed border-ink-600 px-2 font-mono text-[9px] uppercase tracking-wider text-faint">
                <IconWand size={11} />
                + your own scene
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* -------- step rail -------- */}
      <section className="rise rise-4 mt-14 grid gap-px overflow-hidden rounded-xl border border-line bg-line sm:grid-cols-3">
        {[
          {
            n: "01",
            title: "Develop the subject",
            copy: "Drop a photo. The on-device model segments your subject in a few seconds — watch the scan line work.",
            accent: "text-ember-400",
          },
          {
            n: "02",
            title: "Hang a backdrop",
            copy: "Pick a named studio paper, a gradient, or upload your own scene. Refine edges and seat the subject with a soft shadow.",
            accent: "text-jade-400",
          },
          {
            n: "03",
            title: "Print & export",
            copy: "Download a flattened JPG, a true-alpha PNG, or copy straight to your clipboard. Then do it all again.",
            accent: "text-ember-300",
          },
        ].map((s) => (
          <div key={s.n} className="group bg-ink-900 p-6 transition-colors duration-300 hover:bg-ink-850">
            <span className={`font-display text-4xl font-extrabold ${s.accent} opacity-80 transition-opacity group-hover:opacity-100`}>
              {s.n}
            </span>
            <h3 className="mt-3 font-display text-lg font-bold text-paper">{s.title}</h3>
            <p className="mt-2 text-sm leading-relaxed text-muted">{s.copy}</p>
          </div>
        ))}
      </section>

      <section className="mt-14 grid gap-8 border-b border-line-soft pb-10 lg:grid-cols-[0.8fr_1.2fr]">
        <div>
          <p className="label-tech mb-3 text-jade-400">A closer look</p>
          <h2 className="font-display text-3xl font-bold tracking-tight text-paper">Made for quick, careful background edits.</h2>
          <p className="mt-4 text-sm leading-7 text-muted">Use SceneShift for profile photos, product images, creative portraits, presentation graphics, and personal projects. The editor gives you control over the new background and the final export instead of applying a single preset.</p>
          <a href="/how-it-works" className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-jade-400 underline decoration-jade-400/40 underline-offset-4 hover:text-jade-300">Read the step-by-step guide <span aria-hidden="true">→</span></a>
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          <article className="rounded-lg border border-line-soft bg-ink-900/70 p-4">
            <h3 className="font-display font-bold text-paper">What file types work?</h3>
            <p className="mt-2 text-sm leading-6 text-muted">The editor accepts common JPG, PNG, and WebP image files. Very large images may require more memory and processing time.</p>
          </article>
          <article className="rounded-lg border border-line-soft bg-ink-900/70 p-4">
            <h3 className="font-display font-bold text-paper">Are photos uploaded?</h3>
            <p className="mt-2 text-sm leading-6 text-muted">No. The selected photo is processed in your browser. The AI engine and model files are downloaded from delivery services when needed.</p>
          </article>
          <article className="rounded-lg border border-line-soft bg-ink-900/70 p-4">
            <h3 className="font-display font-bold text-paper">Why is the first edit slower?</h3>
            <p className="mt-2 text-sm leading-6 text-muted">The browser needs to download the AI engine and model the first time. Later visits may reuse cached files.</p>
          </article>
          <article className="rounded-lg border border-line-soft bg-ink-900/70 p-4">
            <h3 className="font-display font-bold text-paper">Which export should I choose?</h3>
            <p className="mt-2 text-sm leading-6 text-muted">Choose PNG when you need transparency. Choose JPG for a flattened image with a solid background.</p>
          </article>
        </div>
      </section>

      <section className="mt-9 flex flex-wrap items-center justify-between gap-4">
        <p className="max-w-2xl text-sm leading-6 text-muted">For detailed instructions, limitations, and troubleshooting steps, visit the SceneShift guide. For questions about this website, use the Contact page.</p>
        <a href="/about" className="rounded-lg border border-line px-4 py-2 text-sm text-paper transition-colors hover:border-jade-500/50 hover:text-jade-400">About SceneShift</a>
      </section>
    </main>
  );
}
