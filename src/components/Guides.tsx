import type { ReactNode } from "react";
import AdSenseIntegration from "./AdSenseIntegration";
import FooterStrip from "./FooterStrip";
import TopBar from "./TopBar";

function GuideShell({ children }: { children: ReactNode }) {
  return (
    <div className="relative flex min-h-screen flex-col bg-black text-white">
      <TopBar engine="idle" working={false} onWarmup={() => undefined} warming={false} hideWarmup />
      <main className="mx-auto w-full max-w-4xl flex-1 px-4 py-10 sm:px-6 lg:py-14">
        {children}
      </main>
      <AdSenseIntegration />
      <FooterStrip />
    </div>
  );
}

function Heading({ eyebrow, title, intro }: { eyebrow: string; title: string; intro: string }) {
  return (
    <header className="mb-9 border-b border-white/10 pb-7">
      <p className="label-tech mb-3 text-zinc-400">{eyebrow}</p>
      <h1 className="text-4xl font-semibold tracking-tight text-white sm:text-5xl">{title}</h1>
      <p className="mt-4 max-w-3xl text-base leading-7 text-zinc-400">{intro}</p>
      <p className="mt-4 font-mono text-[11px] uppercase tracking-wider text-zinc-500">Updated December 30, 2026</p>
    </header>
  );
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="mb-8">
      <h2 className="mb-3 text-xl font-medium text-white">{title}</h2>
      <div className="space-y-3 text-sm leading-7 text-zinc-400">{children}</div>
    </section>
  );
}

function GuideLink({ href, title, summary }: { href: string; title: string; summary: string }) {
  return (
    <a href={href} className="block rounded-xl border border-white/10 bg-white/[0.025] p-5 transition-colors hover:border-white/25 hover:bg-white/[0.045]">
      <h2 className="text-lg font-medium text-white">{title}</h2>
      <p className="mt-2 text-sm leading-7 text-zinc-400">{summary}</p>
      <span className="mt-3 inline-block text-sm text-white underline underline-offset-4">Read guide</span>
    </a>
  );
}

export function GuidesIndexPage() {
  return (
    <GuideShell>
      <Heading eyebrow="SceneShift learning centre" title="Practical guides to better background edits" intro="Learn how to prepare source photos, improve subject edges, choose an output format, and check an edited image before using it." />
      <div className="grid gap-4 sm:grid-cols-2">
        <GuideLink href="/guides/product-photo-backgrounds" title="Create cleaner product photos" summary="A practical workflow for replacing busy backgrounds, choosing a studio colour, and keeping product details readable." />
        <GuideLink href="/guides/hair-and-fine-edges" title="Improve hair and fine edges" summary="How lighting, contrast, source selection, and careful edge refinement affect the appearance of a cutout." />
        <GuideLink href="/guides/transparent-png" title="Understand transparent PNG files" summary="Learn when to export transparency, how alpha channels work, and how to check the result in another app." />
      </div>
      <Section title="Start with the editor"><p>SceneShift processes a selected image in the browser. Choose a photo, allow the first-run model download to finish, select a replacement backdrop, review the edges, and export the result. The <a className="text-white underline underline-offset-4" href="/how-it-works">step-by-step guide</a> covers the complete interface workflow.</p></Section>
      <p className="text-sm text-zinc-400">These guides are general editing education. Results vary with the source photograph, image dimensions, lighting, subject outline, browser, and available device memory.</p>
    </GuideShell>
  );
}

export function ProductPhotoGuide() {
  return (
    <GuideShell>
      <Heading eyebrow="Photo editing guide" title="How to create a cleaner product photo background" intro="A repeatable approach to preparing a product image, replacing a distracting scene, and checking whether the finished composition still represents the item clearly." />
      <Section title="1. Choose a useful source photograph"><p>Start with an image in which the product is fully visible and reasonably sharp. A clear outline helps the segmentation model distinguish the item from the original scene. Avoid photographs where the product blends into a similarly coloured wall, is heavily motion-blurred, or is hidden behind another object.</p><p>Use even lighting where possible. Strong glare on glass, polished metal, or plastic can make an edge difficult to distinguish. A soft shadow in the original photograph is not automatically a defect; it may contain useful cues about the product's shape.</p></Section>
      <Section title="2. Select a background that supports the item"><p>Use a plain studio colour when the goal is a simple catalogue-style image. Choose a backdrop with enough contrast to keep the product outline visible, but avoid a colour so saturated that it competes with the item. A neutral grey, warm off-white, or restrained brand colour can work well depending on the product.</p><p>A gradient can add depth, but the brightest or darkest area should not make important product details difficult to inspect. For a custom scene, check that the background does not introduce misleading context or imply that the product comes with accessories that are not included.</p></Section>
      <Section title="3. Check scale, edges, and shadow"><p>After the cutout is created, inspect the entire outline rather than only the centre of the preview. Look around handles, straps, thin cables, transparent packaging, and small gaps. If the edge appears too sharp or too soft, adjust the edge-softness control gradually and compare the result with the original.</p><p>A ground shadow can help an object feel anchored, but it should not obscure product features or suggest a direction of light that conflicts strongly with the background. Toggle it off when a clean floating cutout is more appropriate.</p></Section>
      <Section title="4. Export and review the actual file"><p>Use PNG when you need an image with transparency or when preserving crisp edges is important. Use JPG when the background is already final and a broadly compatible flattened image is required. Open the downloaded file in a second application or browser tab to check that the colours, framing, and edges survived export.</p><p>For online listings, also follow the marketplace's current image rules. Do not use a background edit to hide damage, change a product's colour, add features that are not present, or otherwise misrepresent what a buyer will receive.</p></Section>
      <Section title="A final quality checklist"><ul className="list-disc space-y-2 pl-5"><li>The product is fully inside the frame and not unintentionally cropped.</li><li>Small components and the outer silhouette remain visible.</li><li>The background does not blend into the subject or distract from it.</li><li>The shadow and perspective look plausible for the intended presentation.</li><li>The exported image opens correctly and accurately represents the real item.</li></ul></Section>
      <p className="text-sm text-zinc-400">Try the <a className="text-white underline underline-offset-4" href="/#studio">SceneShift background studio</a> or read the <a className="text-white underline underline-offset-4" href="/how-it-works">complete usage guide</a>.</p>
    </GuideShell>
  );
}

export function FineEdgesGuide() {
  return (
    <GuideShell>
      <Heading eyebrow="Photo editing guide" title="How to get cleaner hair and fine edges in a background cutout" intro="Hair, fur, foliage, mesh, and thin objects are challenging because their boundaries can contain many small details and partly transparent pixels." />
      <Section title="1. Make the subject easier to distinguish"><p>When taking a new photograph, place the subject against a background that differs in tone or colour. Dark hair against a dark wall and pale fur against a bright window are difficult combinations because the boundary has little visible contrast. A simple background is usually easier to work with than a crowded scene.</p><p>Use enough light to reveal texture without clipping bright areas. Keep the subject in focus and avoid motion blur. If you can choose the framing, leave a little space around the hair or other fine details instead of cropping them tightly against the frame.</p></Section>
      <Section title="2. Understand what the model can and cannot infer"><p>Background removal estimates which pixels belong to the foreground. At a clean solid edge, that decision is relatively straightforward. Fine hair strands, translucent fabric, glass, smoke, and motion blur blend gradually into the background, so there may not be a single objectively correct boundary.</p><p>For that reason, an automated cutout can omit wispy strands, retain small pieces of the old background, or create a faint halo. A more complex source photo does not guarantee a more detailed result.</p></Section>
      <Section title="3. Refine gently and compare often"><p>Use SceneShift's edge-softness control in small increments. Too little softness can leave a hard cut line; too much can make hair and fabric look blurred or detached. Compare the edited result against the source image and inspect both light and dark areas around the outline.</p><p>Try more than one replacement background if the edge is difficult to judge. A pale fringe may be obvious against a dark background and nearly invisible against a light one. This is a useful diagnostic step, not a reason to hide a poor edge with a background colour.</p></Section>
      <Section title="4. Choose an export format for the destination"><p>PNG preserves partial transparency around fine edges and is generally the better choice when the cutout will be placed over another design. JPG flattens the composition against a solid background and can be useful when the background is final. Check the exported PNG over both light and dark colours in a separate design or image application.</p></Section>
      <Section title="Troubleshooting visible halos"><p>If an outline has a coloured fringe, the original background may have been reflected in the edge pixels. Try a source image with cleaner lighting and stronger subject-to-background contrast. If some strands are missing, avoid increasing softness repeatedly; that control changes the edge appearance but does not reconstruct detail that the model did not identify.</p><p>For high-stakes commercial, editorial, or print work, inspect the result at its intended output size and consider a dedicated manual masking workflow when individual strands must be preserved precisely.</p></Section>
      <p className="text-sm text-zinc-400">Open the <a className="text-white underline underline-offset-4" href="/#studio">SceneShift editor</a> to test an image, or visit the <a className="text-white underline underline-offset-4" href="/guides">guide library</a>.</p>
    </GuideShell>
  );
}

export function TransparentPngGuide() {
  return (
    <GuideShell>
      <Heading eyebrow="File format guide" title="Transparent PNG images: what they are and when to use them" intro="A transparent PNG can place a cutout over another design without carrying a solid rectangular background. This guide explains what to check before sharing or reusing one." />
      <Section title="What transparency means"><p>A PNG can store an alpha value alongside its colour information. Fully opaque pixels cover what is underneath, fully transparent pixels reveal the layer below, and partially transparent pixels blend with the underlying image. Those partly transparent pixels are important around soft edges such as hair, feathers, and shadows.</p><p>Transparency is not a white background. Some image viewers show transparent areas as a checkerboard, while others display them against a dark, light, or coloured canvas. The viewer's background is only a preview; it is not necessarily part of the image file.</p></Section>
      <Section title="When PNG is the right choice"><p>Choose PNG when you need a subject cutout for a presentation, product layout, social graphic, website composition, or another image that will sit over a different background. PNG is also useful when you want to keep sharp graphic edges and avoid the compression artifacts that can appear around detailed boundaries in a lossy JPEG.</p><p>PNG files can be larger than comparable JPG files, especially for large photographs. If the image is already flattened onto its final background and file size matters, a JPG may be more practical.</p></Section>
      <Section title="How to export a transparent cutout in SceneShift"><ol className="list-decimal space-y-2 pl-5"><li>Choose a supported JPG, PNG, or WebP source image and wait for processing to finish.</li><li>Review the isolated subject against the preview background. Check the edges and any small gaps.</li><li>Use the transparent cutout download control when you need only the isolated foreground subject.</li><li>Open the downloaded PNG in another application and confirm that the transparent area is still transparent.</li></ol></Section>
      <Section title="Common checks before using the file"><p>Place the PNG over a light background and then a dark background. This can reveal leftover pixels from the old scene or a bright/dark fringe around the silhouette. Check the image dimensions and make sure the subject has not been cropped. If a shadow is included, confirm that it is intentional and does not create an unwanted opaque patch.</p><p>Some messaging apps, document editors, and upload forms automatically convert images or flatten transparency. When the alpha channel matters, test the exact file and workflow you plan to use rather than relying only on a thumbnail preview.</p></Section>
      <Section title="PNG and JPG compared"><div className="overflow-x-auto"><table className="w-full border-collapse text-left"><thead><tr className="border-b border-white/15 text-white"><th className="py-2 pr-4">Format</th><th className="py-2 pr-4">Best use</th><th className="py-2">Transparency</th></tr></thead><tbody><tr className="border-b border-white/10"><td className="py-3 pr-4">PNG</td><td className="py-3 pr-4">Cutouts, overlays, graphics, crisp edges</td><td className="py-3">Supports alpha transparency</td></tr><tr><td className="py-3 pr-4">JPG</td><td className="py-3 pr-4">Flattened photographs and final backgrounds</td><td className="py-3">Does not support transparency</td></tr></tbody></table></div></Section>
      <p className="text-sm text-zinc-400">Use the <a className="text-white underline underline-offset-4" href="/#studio">SceneShift background studio</a> to prepare a cutout, or read more in the <a className="text-white underline underline-offset-4" href="/guides">editing guide library</a>.</p>
    </GuideShell>
  );
}

export function getGuidePage(pathname: string) {
  switch (pathname.replace(/\/+$/, "").toLowerCase() || "/") {
    case "/guides": return <GuidesIndexPage />;
    case "/guides/product-photo-backgrounds": return <ProductPhotoGuide />;
    case "/guides/hair-and-fine-edges": return <FineEdgesGuide />;
    case "/guides/transparent-png": return <TransparentPngGuide />;
    default: return null;
  }
}
