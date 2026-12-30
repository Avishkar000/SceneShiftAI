import { useRef, useState, type DragEvent } from "react";
import { cn } from "@/utils/cn";
import { GRADIENTS, PAPER_COLORS } from "@/lib/palettes";
import ParticleDome from "./ParticleDome";
import LoadingDots3D from "./LoadingDots3D";
import { IconArrowUpRight, IconPause, IconPlay, IconUpload } from "./icons";

interface Props {
  onFile: (file: File) => void;
  busy: boolean;
  uploadInputRef?: React.RefObject<HTMLInputElement | null>;
}

const RAIL_ITEMS = [
  { id: "overview", label: "Overview" },
  { id: "showcase", label: "3D Engine" },
  { id: "studio", label: "Studio" },
  { id: "workflow", label: "Workflow" },
  { id: "guides", label: "Guides" },
  { id: "details", label: "Details" },
] as const;

export default function Landing({ onFile, busy, uploadInputRef }: Props) {
  const localRef = useRef<HTMLInputElement>(null);
  const inputRef = uploadInputRef ?? localRef;
  const [dragging, setDragging] = useState(false);
  const [globePlaying, setGlobePlaying] = useState(true);
  const [activeTab, setActiveTab] = useState<"colors" | "gradients" | "custom">("colors");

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
    <main className="relative z-10 w-full">
      {/* Global hidden file input shared by hero & navbar CTAs */}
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

      {/* ================= HERO: Pure black + 3D white dots dome (matching video) ================= */}
      <section
        id="overview"
        className="relative flex min-h-[86vh] w-full flex-col items-center justify-end overflow-hidden pb-16 pt-12 sm:pb-24"
      >
        {/* Massive 3D glowing white dots dome */}
        <div className="absolute inset-0">
          <ParticleDome />
          {/* Soft bottom vignette so title sits crisply on pure black */}
          <div
            className="pointer-events-none absolute inset-x-0 bottom-0 h-[52%]"
            style={{
              background:
                "linear-gradient(180deg, rgba(0,0,0,0) 0%, rgba(0,0,0,0.62) 48%, rgba(0,0,0,0.96) 100%)",
            }}
          />
        </div>

        {/* Center display title & plain clean CTA */}
        <div className="relative z-10 mx-auto flex max-w-4xl flex-col items-center px-5 text-center">
          <h1 className="rise text-[clamp(3.6rem,11vw,7.4rem)] font-semibold leading-[0.95] tracking-[-0.045em] text-white">
            SceneShift
          </h1>

          <p className="rise rise-1 mt-6 max-w-[34ch] text-[clamp(1.1rem,2.3vw,1.65rem)] font-normal leading-[1.35] tracking-[-0.015em] text-white/92">
            Swap any photo background with on-device AI.
          </p>

          <div className="rise rise-2 mt-8 flex flex-wrap items-center justify-center gap-3">
            <button
              onClick={() => inputRef.current?.click()}
              disabled={busy}
              className="inline-flex items-center gap-2 rounded-full bg-white px-6 py-3 text-[14px] font-medium text-black transition-all duration-200 hover:bg-zinc-200 disabled:opacity-50"
            >
              Upload a photo
              <IconArrowUpRight size={15} />
            </button>

            <button
              onClick={loadSample}
              disabled={busy}
              className="inline-flex items-center gap-2 rounded-full border border-white/18 bg-black/50 px-5 py-3 text-[14px] font-normal text-white backdrop-blur-sm transition-all duration-200 hover:border-white/40 hover:bg-white/[0.06] disabled:opacity-50"
            >
              Try sample photo
            </button>
          </div>
        </div>
      </section>

      {/* ================= SHOWCASE: Minimal rounded dark frame with 3D wireframe globe ================= */}
      <section id="showcase" className="mx-auto w-full max-w-[1200px] px-5 pb-20 pt-4 sm:px-8">
        <div className="relative flex min-h-[380px] flex-col items-center justify-center overflow-hidden rounded-2xl border border-white/[0.09] bg-[#040405] px-6 py-12 sm:min-h-[500px]">
          <LoadingDots3D
            size={360}
            dotCount={210}
            variant="globe"
            playing={globePlaying}
            className="max-w-full cursor-pointer"
          />

          {/* Subtle center control icon matching video's minimal play/pause overlay */}
          <button
            type="button"
            onClick={() => setGlobePlaying((p) => !p)}
            aria-label={globePlaying ? "Pause 3D animation" : "Play 3D animation"}
            className="absolute bottom-5 left-5 flex h-9 w-9 items-center justify-center rounded-full border border-white/16 bg-black/75 text-white backdrop-blur-sm transition-colors hover:border-white/40 hover:bg-white/10"
          >
            {globePlaying ? <IconPause size={14} /> : <IconPlay size={14} />}
          </button>

          <p className="pointer-events-none absolute bottom-6 right-6 text-[12px] text-zinc-500">
            Click anywhere to trigger 3D dot ripples
          </p>
        </div>

        <p className="mx-auto mt-10 max-w-[54ch] text-center text-[15.5px] leading-[1.7] text-zinc-300">
          SceneShift runs an on-device neural segmentation model right inside your browser tab. Remove
          backgrounds cleanly, place your subject onto studio tones, gradients, or custom scenes, and
          export crisp PNG or JPG files without uploading your photo to a server.
        </p>
      </section>

      {/* ================= EDITORIAL SPLIT LAYOUT (matching video's left rail + clean right column) ================= */}
      <div className="mx-auto grid w-full max-w-[1280px] gap-12 px-5 pb-24 sm:px-8 lg:grid-cols-[220px_minmax(0,1fr)] lg:gap-16">
        {/* Sticky left rail navigation */}
        <aside className="hidden lg:block">
          <nav aria-label="Page sections" className="sticky top-28 space-y-3 text-[13.5px]">
            {RAIL_ITEMS.map((item, idx) => (
              <a
                key={item.id}
                href={`#${item.id}`}
                className={cn(
                  "block transition-colors hover:text-white",
                  idx === 2 ? "font-medium text-white" : "text-zinc-500"
                )}
              >
                {item.label}
              </a>
            ))}
          </nav>
        </aside>

        {/* Main right column */}
        <div className="min-w-0 space-y-24">
          {/* -------- Studio dropzone -------- */}
          <section id="studio" className="scroll-mt-24">
            <h2 className="text-[clamp(1.75rem,3vw,2.35rem)] font-medium tracking-[-0.03em] text-white">
              Background Studio
            </h2>
            <p className="mt-3 max-w-[56ch] text-[15px] leading-[1.65] text-zinc-400">
              Drop a JPG, PNG, or WebP photo below, paste from your clipboard, or start with the
              included street portrait. Processing begins immediately with our 3D particle loader.
            </p>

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
                "group relative mt-8 flex cursor-pointer flex-col items-center justify-center rounded-2xl border border-white/12 bg-[#08080a]/90 px-8 py-16 text-center transition-all duration-300",
                "hover:border-white/30 hover:bg-[#0d0d10]",
                dragging && "border-white/60 bg-white/[0.05]"
              )}
            >
              <div className="flex h-14 w-14 items-center justify-center rounded-full border border-white/14 bg-white/[0.04] text-white transition-transform duration-300 group-hover:scale-105">
                <IconUpload size={22} />
              </div>

              <p className="mt-5 text-[18px] font-medium tracking-[-0.015em] text-white">
                {dragging ? "Release to process image" : "Select or drop a photo"}
              </p>
              <p className="mt-2 text-[13.5px] text-zinc-500">
                JPG, PNG, or WebP · processed locally · paste with <kbd>Ctrl</kbd> <kbd>V</kbd>
              </p>

              <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
                <span className="inline-flex items-center gap-2 rounded-full bg-white px-5 py-2.5 text-[13.5px] font-medium text-black transition-colors group-hover:bg-zinc-200">
                  Choose file
                </span>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    void loadSample();
                  }}
                  disabled={busy}
                  className="inline-flex items-center gap-2.5 rounded-full border border-white/16 bg-transparent py-1.5 pl-1.5 pr-4 text-[13.5px] text-zinc-300 transition-colors hover:border-white/35 hover:text-white disabled:opacity-45"
                >
                  <img
                    src={`${import.meta.env.BASE_URL}sample-street.jpg`}
                    alt="Sample street portrait"
                    className="h-7 w-7 rounded-full object-cover"
                  />
                  Try street sample
                </button>
              </div>
            </div>

            {/* Clean pill-tabbed backdrop preview matching video's rounded pill switcher */}
            <div className="mt-8 rounded-2xl border border-white/[0.08] bg-[#070708] p-5 sm:p-6">
              <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/[0.08] pb-4">
                <span className="text-[13px] font-medium text-zinc-200">Included backdrops</span>
                <div className="flex flex-wrap gap-1.5">
                  {(
                    [
                      ["colors", "Studio papers"],
                      ["gradients", "Gradients"],
                      ["custom", "Custom scenes"],
                    ] as const
                  ).map(([id, label]) => (
                    <button
                      key={id}
                      type="button"
                      onClick={() => setActiveTab(id)}
                      className={cn(
                        "rounded-full px-3.5 py-1.5 text-[12.5px] transition-colors",
                        activeTab === id
                          ? "bg-white font-medium text-black"
                          : "border border-white/10 text-zinc-400 hover:border-white/25 hover:text-white"
                      )}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="mt-5">
                {activeTab === "colors" && (
                  <div className="flex flex-wrap gap-2.5">
                    {PAPER_COLORS.map((c) => (
                      <div key={c.hex} className="group flex flex-col items-center gap-1.5" title={c.name}>
                        <span
                          className="h-9 w-9 rounded-lg border border-white/12 transition-transform duration-150 group-hover:scale-110"
                          style={{ background: c.hex }}
                        />
                      </div>
                    ))}
                  </div>
                )}

                {activeTab === "gradients" && (
                  <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                    {GRADIENTS.map((g) => (
                      <div
                        key={g.name}
                        className="relative h-16 overflow-hidden rounded-lg border border-white/10"
                        style={{ background: `linear-gradient(180deg, ${g.from}, ${g.to})` }}
                      >
                        <span className="absolute bottom-2 left-2.5 text-[11px] font-medium text-white drop-shadow">
                          {g.name}
                        </span>
                      </div>
                    ))}
                  </div>
                )}

                {activeTab === "custom" && (
                  <p className="text-[14px] leading-relaxed text-zinc-400">
                    Upload any photograph as your replacement background. Adjust lens blur and
                    dimming smoothly, feather cutout edges, and ground your subject with a soft
                    contact shadow — all rendered in real time.
                  </p>
                )}
              </div>
            </div>
          </section>

          {/* -------- Workflow table (clean hairline dividers like video) -------- */}
          <section id="workflow" className="scroll-mt-24">
            <h2 className="text-[clamp(1.6rem,2.6vw,2.1rem)] font-medium tracking-[-0.03em] text-white">
              How it works
            </h2>
            <div className="mt-6 divide-y divide-white/[0.09] border-y border-white/[0.09]">
              {[
                {
                  step: "01",
                  title: "Isolate subject",
                  detail: "Select or drop an image. ISNet ONNX-WASM runs directly in your browser with smooth 3D particle progress feedback.",
                },
                {
                  step: "02",
                  title: "Replace backdrop",
                  detail: "Choose among 18 studio paper colors, 6 calibrated gradients, transparent alpha, or your own uploaded scene.",
                },
                {
                  step: "03",
                  title: "Refine & export",
                  detail: "Fine-tune edge softness, add a natural ground shadow, compare before and after, then export PNG, JPG, or clipboard.",
                },
              ].map((row) => (
                <div
                  key={row.step}
                  className="grid gap-3 py-6 sm:grid-cols-[72px_200px_minmax(0,1fr)] sm:items-baseline"
                >
                  <span className="font-mono text-[12px] text-zinc-500">{row.step}</span>
                  <h3 className="text-[15.5px] font-medium text-white">{row.title}</h3>
                  <p className="text-[14.5px] leading-[1.6] text-zinc-400">{row.detail}</p>
                </div>
              ))}
            </div>
          </section>

          {/* -------- Original learning resources -------- */}
          <section id="guides" className="scroll-mt-24">
            <h2 className="text-[clamp(1.6rem,2.6vw,2.1rem)] font-medium tracking-[-0.03em] text-white">
              Practical photo editing guides
            </h2>
            <p className="mt-3 max-w-[60ch] text-[14.5px] leading-[1.7] text-zinc-400">
              Learn how to prepare source images, judge the quality of a cutout, and choose the right export format for the job.
            </p>
            <div className="mt-6 grid gap-4 sm:grid-cols-2">
              <a href="/guides/product-photo-backgrounds" className="rounded-xl border border-white/[0.08] bg-[#070708] p-5 transition-colors hover:border-white/25">
                <h3 className="text-[15px] font-medium text-white">Create cleaner product photos</h3>
                <p className="mt-2 text-[13.5px] leading-[1.6] text-zinc-400">Prepare a product image, choose a useful studio backdrop, refine the silhouette, and review the exported file.</p>
                <span className="mt-3 inline-block text-[13px] text-white underline underline-offset-4">Read product photo guide</span>
              </a>
              <a href="/guides/hair-and-fine-edges" className="rounded-xl border border-white/[0.08] bg-[#070708] p-5 transition-colors hover:border-white/25">
                <h3 className="text-[15px] font-medium text-white">Improve hair and fine edges</h3>
                <p className="mt-2 text-[13.5px] leading-[1.6] text-zinc-400">Understand why fine details are difficult and how contrast, lighting, and gentle refinement help.</p>
                <span className="mt-3 inline-block text-[13px] text-white underline underline-offset-4">Read edge refinement guide</span>
              </a>
              <a href="/guides/transparent-png" className="rounded-xl border border-white/[0.08] bg-[#070708] p-5 transition-colors hover:border-white/25">
                <h3 className="text-[15px] font-medium text-white">Understand transparent PNGs</h3>
                <p className="mt-2 text-[13.5px] leading-[1.6] text-zinc-400">Learn how transparency works, when PNG is preferable to JPG, and how to check an alpha channel.</p>
                <span className="mt-3 inline-block text-[13px] text-white underline underline-offset-4">Read PNG export guide</span>
              </a>
              <a href="/guides" className="rounded-xl border border-white/[0.08] bg-[#070708] p-5 transition-colors hover:border-white/25">
                <h3 className="text-[15px] font-medium text-white">Browse all editing guides</h3>
                <p className="mt-2 text-[13.5px] leading-[1.6] text-zinc-400">Explore the full learning library and practical background-editing advice.</p>
                <span className="mt-3 inline-block text-[13px] text-white underline underline-offset-4">Open guide library</span>
              </a>
            </div>
          </section>

          {/* -------- Details / FAQ -------- */}
          <section id="details" className="scroll-mt-24">
            <h2 className="text-[clamp(1.6rem,2.6vw,2.1rem)] font-medium tracking-[-0.03em] text-white">
              Technical overview
            </h2>
            <div className="mt-6 grid gap-4 sm:grid-cols-2">
              {[
                {
                  q: "Supported formats",
                  a: "Works with standard JPG, PNG, and WebP images. Exports true-alpha PNG or flattened JPG files.",
                },
                {
                  q: "Local privacy",
                  a: "Your image never leaves the browser tab. Only the AI model weights download once and cache locally.",
                },
                {
                  q: "First run speed",
                  a: "The initial run fetches the segmentation model (~80 MB). Subsequent edits start immediately from cache.",
                },
                {
                  q: "Interactive 3D UI",
                  a: "Smooth 3D white dot physics respond to every click, cursor drift, loading state, and generation task.",
                },
              ].map((item) => (
                <article
                  key={item.q}
                  className="rounded-xl border border-white/[0.08] bg-[#070708] p-5 transition-colors hover:border-white/18"
                >
                  <h3 className="text-[15px] font-medium text-white">{item.q}</h3>
                  <p className="mt-2 text-[13.5px] leading-[1.6] text-zinc-400">{item.a}</p>
                </article>
              ))}
            </div>

            <div className="mt-8 flex flex-wrap items-center gap-4">
              <a
                href="/how-it-works"
                className="inline-flex items-center gap-1.5 rounded-full border border-white/16 px-5 py-2.5 text-[13.5px] text-white transition-colors hover:border-white/38 hover:bg-white/[0.05]"
              >
                Read step-by-step guide
                <IconArrowUpRight size={14} />
              </a>
              <a
                href="/about"
                className="text-[13.5px] text-zinc-400 transition-colors hover:text-white"
              >
                About SceneShift →
              </a>
            </div>
          </section>
        </div>
      </div>
    </main>
  );
}
