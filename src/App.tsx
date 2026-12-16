import { useCallback, useEffect, useRef, useState } from "react";
import AdSenseIntegration from "./components/AdSenseIntegration";
import BackdropPanel from "./components/BackdropPanel";
import FooterStrip from "./components/FooterStrip";
import { getInfoPage } from "./components/InfoPage";
import Landing from "./components/Landing";
import ResultStage from "./components/ResultStage";
import SubjectPanel from "./components/SubjectPanel";
import TopBar from "./components/TopBar";
import { IconScissors } from "./components/icons";
import { getEngine } from "./lib/engine";
import { baseName, downloadCanvas, downloadUrl, fileToPhoto, loadImage } from "./lib/imaging";
import type {
  BgConfig,
  Cutout,
  EngineStatus,
  Photo,
  RunProgress,
  SessionItem,
} from "./lib/types";

function useLoadedImage(src: string | null | undefined): HTMLImageElement | null {
  const [img, setImg] = useState<HTMLImageElement | null>(null);
  useEffect(() => {
    if (!src) {
      setImg(null);
      return;
    }
    let alive = true;
    loadImage(src)
      .then((el) => alive && setImg(el))
      .catch(() => alive && setImg(null));
    return () => {
      alive = false;
    };
  }, [src]);
  return img;
}

export default function App() {
  const [photo, setPhoto] = useState<Photo | null>(null);
  const [cutout, setCutout] = useState<Cutout | null>(null);
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState<RunProgress | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [engine, setEngine] = useState<EngineStatus>("idle");
  const [warming, setWarming] = useState(false);

  const [bg, setBgState] = useState<BgConfig>({ kind: "color", color: "#1b2a52" });
  const [softness, setSoftness] = useState(16);
  const [shadow, setShadow] = useState(true);
  const [compare, setCompare] = useState(false);
  const [recentColors, setRecentColors] = useState<string[]>([]);
  const [history, setHistory] = useState<SessionItem[]>([]);
  const [toast, setToast] = useState<string | null>(null);

  const busyRef = useRef(false);
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const cutoutImg = useLoadedImage(cutout?.url);
  const bgImageEl = useLoadedImage(bg.kind === "image" ? bg.dataUrl : null);

  const flash = useCallback((msg: string) => {
    setToast(msg);
    if (toastTimer.current) clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(null), 2800);
  }, []);

  const setBg = useCallback(
    (b: BgConfig) => {
      setBgState((prev) => {
        if (b.kind === "color" && (prev.kind !== "color" || prev.color !== b.color)) {
          setRecentColors((r) => [b.color, ...r.filter((c) => c.toLowerCase() !== b.color.toLowerCase())].slice(0, 6));
        }
        return b;
      });
    },
    []
  );

  const runEngine = useCallback(
    async (p: Photo) => {
      busyRef.current = true;
      setBusy(true);
      setError(null);
      setCompare(false);
      setProgress({ phase: "fetch", label: "Loading engine", pct: 0 });
      try {
        const { removeBackground } = await getEngine();
        const blob = await removeBackground(p.blob, {
          device: "cpu",
          output: { format: "image/png", quality: 1 },
          progress: (key: string, current: number, total: number) => {
            const isFetch = key.startsWith("fetch");
            if (isFetch) setEngine("loading");
            const pct = total > 0 ? Math.min(100, Math.round((current / total) * 100)) : 0;
            setProgress({
              phase: isFetch ? "fetch" : "run",
              label: isFetch ? "Downloading AI engine · first run only" : "Segmenting subject",
              pct,
            });
          },
        });
        const url = URL.createObjectURL(blob);
        const c: Cutout = { url, width: p.width, height: p.height };
        setCutout(c);
        setEngine("ready");
        setHistory((h) => [{ id: Date.now(), photo: p, cutout: c }, ...h].slice(0, 8));
        flash("Subject cut — now hang a backdrop.");
      } catch (e) {
        console.error(e);
        setError(
          "The AI engine couldn't finish. On the very first run it downloads the model (~80 MB) — check your connection and retry."
        );
      } finally {
        busyRef.current = false;
        setBusy(false);
        setProgress(null);
      }
    },
    [flash]
  );

  const ingestFile = useCallback(
    async (file: File) => {
      if (busyRef.current) {
        flash("Hold on — still cutting the current photo.");
        return;
      }
      if (!file.type.startsWith("image/")) {
        flash("That file isn't an image — try a JPG, PNG or WebP.");
        return;
      }
      try {
        const p = await fileToPhoto(file);
        setPhoto(p);
        setCutout(null);
        void runEngine(p);
      } catch {
        flash("Couldn't decode that image. Try a different file.");
      }
    },
    [flash, runEngine]
  );

  const warmup = useCallback(async () => {
    setWarming(true);
    setEngine("loading");
    try {
      const { preload } = await getEngine();
      await preload({});
      setEngine("ready");
      flash("Engine cached locally — cuts will be instant.");
    } catch {
      setEngine("idle");
      flash("Couldn't fetch the model right now.");
    } finally {
      setWarming(false);
    }
  }, [flash]);

  // paste-to-upload, everywhere
  useEffect(() => {
    const onPaste = (e: ClipboardEvent) => {
      const item = Array.from(e.clipboardData?.items ?? []).find(
        (i) => i.type.startsWith("image/")
      );
      const file = item?.getAsFile();
      if (file) void ingestFile(file);
    };
    window.addEventListener("paste", onPaste);
    return () => window.removeEventListener("paste", onPaste);
  }, [ingestFile]);

  const exportPng = () => {
    if (!canvasRef.current || !photo) return;
    downloadCanvas(canvasRef.current, `${baseName(photo.name)}-sceneshift.png`, "image/png");
    flash("PNG exported — check your downloads.");
  };

  const exportJpg = () => {
    if (!canvasRef.current || !photo) return;
    const src = canvasRef.current;
    const flat = document.createElement("canvas");
    flat.width = src.width;
    flat.height = src.height;
    const ctx = flat.getContext("2d")!;
    ctx.fillStyle = "#f2f1ec";
    ctx.fillRect(0, 0, flat.width, flat.height);
    ctx.drawImage(src, 0, 0);
    downloadCanvas(flat, `${baseName(photo.name)}-sceneshift.jpg`, "image/jpeg", 0.92);
    flash("JPG exported — check your downloads.");
  };

  const copyResult = async () => {
    if (!canvasRef.current) return;
    try {
      const blob = await new Promise<Blob | null>((res) => canvasRef.current!.toBlob(res, "image/png"));
      if (!blob) throw new Error("encode");
      await navigator.clipboard.write([new ClipboardItem({ "image/png": blob })]);
      flash("Copied to clipboard.");
    } catch {
      flash("Clipboard blocked by the browser — use Download instead.");
    }
  };

  const downloadCutout = () => {
    if (!cutout || !photo) return;
    downloadUrl(cutout.url, `${baseName(photo.name)}-cutout.png`);
    flash("Transparent cutout exported.");
  };

  const restore = (item: SessionItem) => {
    if (busyRef.current) return;
    setPhoto(item.photo);
    setCutout(item.cutout);
    setCompare(false);
    setError(null);
  };

  const canExport = !!photo && !!cutout && !busy && !error;
  const infoPage = getInfoPage(window.location.pathname);
  if (infoPage) return infoPage;

  return (
    <div className="relative flex min-h-screen flex-col">
      <TopBar engine={engine} working={busy} onWarmup={warmup} warming={warming} />

      {photo ? (
        <main className="mx-auto w-full max-w-[1440px] flex-1 px-4 pb-8 pt-5 sm:px-6">
          <div className="rise mb-4 flex flex-wrap items-center gap-x-3 gap-y-2">
            <p className="label-tech flex items-center gap-2 !text-paper">
              <IconScissors size={13} className="text-ember-400" />
              Workspace
            </p>
            <span className="max-w-[16rem] truncate rounded-full border border-line bg-ink-900 px-2.5 py-0.5 font-mono text-[10px] tracking-wider text-muted">
              {photo.name}
            </span>
            <button
              onClick={() => setPhoto(null)}
              disabled={busy}
              className="ml-auto rounded-full border border-line px-3 py-1 font-mono text-[10px] uppercase tracking-[0.14em] text-muted transition-all duration-200 hover:-translate-y-px hover:border-ember-500/50 hover:text-ember-400 disabled:opacity-40"
            >
              ← New photo
            </button>
          </div>

          <div className="grid gap-4 lg:grid-cols-[290px_minmax(0,1fr)_330px]">
            <SubjectPanel
              className="rise rise-2 order-2 lg:order-1"
              photo={photo}
              cutout={cutout}
              busy={busy}
              onReplace={ingestFile}
              onDownloadCutout={downloadCutout}
              history={history}
              onRestore={restore}
            />
            <ResultStage
              className="rise order-1 min-w-0 lg:order-2"
              photo={photo}
              cutout={cutout}
              cutoutImg={cutoutImg}
              busy={busy}
              progress={progress}
              error={error}
              bg={bg}
              bgImageEl={bgImageEl}
              softness={softness}
              shadow={shadow}
              compare={compare}
              setCompare={setCompare}
              canvasRef={canvasRef}
              onRetry={() => void runEngine(photo)}
              onDropFile={ingestFile}
            />
            <BackdropPanel
              className="rise rise-3 order-3"
              bg={bg}
              setBg={setBg}
              softness={softness}
              setSoftness={setSoftness}
              shadow={shadow}
              setShadow={setShadow}
              canExport={canExport}
              onExportPng={exportPng}
              onExportJpg={exportJpg}
              onCopy={copyResult}
              recentColors={recentColors}
            />
          </div>
        </main>
      ) : (
        <Landing onFile={ingestFile} busy={busy} />
      )}

      <AdSenseIntegration />
      <FooterStrip />

      {toast && (
        <div className="toast-in fixed bottom-6 left-1/2 z-50 -translate-x-1/2 rounded-lg border border-line bg-ink-800 px-4 py-2.5 text-sm text-paper shadow-[0_16px_40px_-12px_rgba(0,0,0,0.9)]">
          {toast}
        </div>
      )}
    </div>
  );
}
