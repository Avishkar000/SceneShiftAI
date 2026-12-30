import type { ReactElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import AdSenseIntegration from "./components/AdSenseIntegration";
import AmbientDotsBackground from "./components/AmbientDotsBackground";
import ClickDotsBurst from "./components/ClickDotsBurst";
import FooterStrip from "./components/FooterStrip";
import Landing from "./components/Landing";
import TopBar from "./components/TopBar";
import { getInfoPage } from "./components/InfoPage";

const metadata: Record<string, { title: string; description: string }> = {
  "/": {
    title: "SceneShift — Free AI Photo Background Remover & Editor",
    description: "Change photo backgrounds with browser-based AI. Remove a background, refine the subject, choose studio colours or custom scenes, and export PNG or JPG images.",
  },
  "/about": {
    title: "About SceneShift — Browser-Based AI Background Editor",
    description: "Learn what SceneShift does, how its browser-based background editor works, and how image processing is handled.",
  },
  "/how-it-works": {
    title: "How to Change a Photo Background with SceneShift",
    description: "Follow the SceneShift guide to upload a photo, remove its background, refine edges, choose a new scene, and export the result.",
  },
  "/contact": {
    title: "Contact SceneShift",
    description: "Contact the SceneShift website maintainer for product support, feedback, or privacy questions.",
  },
  "/privacy-policy": {
    title: "SceneShift Privacy Policy",
    description: "Read how SceneShift handles browser-based image processing, hosting requests, model downloads, fonts, and advertising technologies.",
  },
  "/terms": {
    title: "SceneShift Terms and Conditions",
    description: "Read the terms for using the SceneShift browser-based AI photo background editor.",
  },
  "/disclaimer": {
    title: "SceneShift Disclaimer",
    description: "Understand the limits of AI background removal, export quality, third-party services, and advertising.",
  },
  "/guides": {
    title: "Photo Editing Guides — SceneShift",
    description: "Practical tutorials for product photo backgrounds, fine hair edges, transparent PNG exports, and browser-based image editing.",
  },
  "/guides/product-photo-backgrounds": {
    title: "How to Create Cleaner Product Photo Backgrounds — SceneShift",
    description: "Learn how to prepare a product photo, choose a useful background, refine edges and shadows, and check the exported image.",
  },
  "/guides/hair-and-fine-edges": {
    title: "Improve Hair and Fine Edges in Background Cutouts — SceneShift",
    description: "Practical tips for source lighting, subject contrast, edge softness, halos, and transparent exports.",
  },
  "/guides/transparent-png": {
    title: "Transparent PNG Images: What They Are and When to Use Them — SceneShift",
    description: "Learn how PNG transparency works, when to use PNG instead of JPG, and how to check an exported cutout.",
  },
};

function StaticHome(): ReactElement {
  return (
    <div className="relative min-h-screen bg-black text-white">
      <AmbientDotsBackground />
      <ClickDotsBurst />
      <div className="relative z-10 flex min-h-screen flex-col">
        <TopBar engine="idle" working={false} onWarmup={() => undefined} warming={false} onOpenStudio={() => undefined} />
        <Landing onFile={() => undefined} busy={false} />
        <AdSenseIntegration />
        <FooterStrip />
      </div>
    </div>
  );
}

export function renderRoute(pathname: string) {
  const path = pathname.replace(/\/+$/, "").toLowerCase() || "/";
  const page: ReactElement = path === "/" ? <StaticHome /> : (getInfoPage(path) ?? <StaticHome />);
  return {
    markup: renderToStaticMarkup(page),
    ...(metadata[path] ?? metadata["/"]),
  };
}

export const prerenderedPaths = Object.keys(metadata);
