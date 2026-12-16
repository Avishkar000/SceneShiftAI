/**
 * The AI engine (@imgly/background-removal + ONNX Runtime) is loaded at
 * runtime from jsDelivr's ESM CDN instead of being bundled.
 *
 * Why: the engine ships ~36 MB of WebAssembly binaries which would be
 * base64-inlined by the single-file build and bloat (or break) the bundle.
 * Loading it on demand keeps the app shell tiny — and the model weights
 * themselves are fetched from IMG.LY's CDN and browser-cached anyway, so the
 * app's network behaviour is unchanged. Works identically in local dev and
 * on Netlify.
 */

export interface EngineModule {
  removeBackground: (image: Blob, config?: Record<string, unknown>) => Promise<Blob>;
  preload: (config?: Record<string, unknown>) => Promise<void>;
}

const ENGINE_URL = "https://cdn.jsdelivr.net/npm/@imgly/background-removal@1.7.0/+esm";

let enginePromise: Promise<EngineModule> | null = null;

export function getEngine(): Promise<EngineModule> {
  if (!enginePromise) {
    enginePromise = import(/* @vite-ignore */ ENGINE_URL).catch((err) => {
      enginePromise = null; // allow retry after network hiccups
      throw err;
    }) as Promise<EngineModule>;
  }
  return enginePromise;
}
