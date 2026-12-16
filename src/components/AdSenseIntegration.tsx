import { useEffect, useRef } from "react";

declare global {
  interface Window {
    adsbygoogle?: Array<Record<string, unknown>>;
  }
}

const clientId = import.meta.env.VITE_ADSENSE_CLIENT_ID?.trim();
const slotId = import.meta.env.VITE_ADSENSE_AD_SLOT_ID?.trim();

/** Loads the publisher script only after a real publisher ID is configured. */
export default function AdSenseIntegration() {
  const adRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (!clientId) return;

    const scriptId = "sceneshift-adsense-script";
    let script = document.getElementById(scriptId) as HTMLScriptElement | null;
    const pushAd = () => {
      if (!slotId || !adRef.current || adRef.current.dataset.adsbygoogleStatus === "done") return;
      try {
        (window.adsbygoogle = window.adsbygoogle || []).push({});
        adRef.current.dataset.adsbygoogleStatus = "done";
      } catch (error) {
        console.warn("AdSense slot could not be initialised yet.", error);
      }
    };

    if (!script) {
      script = document.createElement("script");
      script.id = scriptId;
      script.async = true;
      script.crossOrigin = "anonymous";
      script.src = `https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${encodeURIComponent(clientId)}`;
      script.addEventListener("load", pushAd, { once: true });
      document.head.appendChild(script);
    } else if (script.dataset.loaded === "true") {
      pushAd();
    } else {
      script.addEventListener("load", pushAd, { once: true });
    }

    script.addEventListener("load", () => { script!.dataset.loaded = "true"; }, { once: true });
  }, []);

  if (!clientId || !slotId) return null;

  return (
    <div className="mx-auto my-8 w-full max-w-[1100px] px-4 sm:px-6" aria-label="Advertisement">
      <p className="mb-2 text-center font-mono text-[9px] uppercase tracking-[0.18em] text-faint">Advertisement</p>
      <ins
        ref={(node) => { adRef.current = node; }}
        className="adsbygoogle block min-h-[90px] w-full overflow-hidden rounded-lg border border-line-soft bg-ink-900/40"
        style={{ display: "block" }}
        data-ad-client={clientId}
        data-ad-slot={slotId}
        data-ad-format="auto"
        data-full-width-responsive="true"
      />
    </div>
  );
}
