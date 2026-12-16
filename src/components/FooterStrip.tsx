const links = [
  ["How it works", "/how-it-works"],
  ["About", "/about"],
  ["Contact", "/contact"],
  ["Privacy", "/privacy-policy"],
  ["Terms", "/terms"],
  ["Disclaimer", "/disclaimer"],
] as const;

export default function FooterStrip() {
  return (
    <footer className="border-t border-line-soft bg-ink-900/80">
      <div className="mx-auto w-full max-w-[1440px] px-4 py-5 sm:px-6">
        <div className="flex flex-wrap items-center gap-x-6 gap-y-2 font-mono text-[10px] uppercase tracking-[0.14em] text-faint">
          <span className="text-muted">
            Scene<span className="text-ember-400">Shift</span> — the darkroom in your tab
          </span>
          <span className="hidden md:inline">AI: @imgly/background-removal · ISNet · ONNX-WASM</span>
          <span className="ml-auto flex items-center gap-1.5">
            <span className="h-1.5 w-1.5 rounded-full bg-jade-400" />
            Browser-based image editing
          </span>
        </div>
        <nav aria-label="Footer navigation" className="mt-4 flex flex-wrap gap-x-5 gap-y-2 border-t border-line-soft pt-4 text-xs text-muted">
          {links.map(([label, href]) => <a key={href} href={href} className="transition-colors hover:text-jade-400">{label}</a>)}
        </nav>
        <p className="mt-4 text-center font-mono text-[10px] uppercase tracking-[0.16em] text-faint">Created by Avishkar</p>
      </div>
    </footer>
  );
}
