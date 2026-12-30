import { createServer } from "vite";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";

const root = process.cwd();
const dist = path.join(root, "dist");
const siteUrl = (process.env.VITE_SITE_URL || "https://sceneshiftai.vercel.app").replace(/\/+$/, "");
const vite = await createServer({
  configFile: path.join(root, "vite.config.ts"),
  mode: "production",
  server: { middlewareMode: true },
  appType: "custom",
});

try {
  const { renderRoute, prerenderedPaths } = await vite.ssrLoadModule("/src/entry-prerender.tsx");
  const template = await readFile(path.join(dist, "index.html"), "utf8");

  for (const route of prerenderedPaths) {
    const { markup, title, description } = renderRoute(route);
    const canonical = route === "/" ? siteUrl + "/" : siteUrl + route;
    let html = template.replace(
      '<div id="root"></div>',
      '<div id="root">' + markup + '</div>' +
        '<noscript><div style="max-width:760px;margin:24px auto;padding:16px;color:#ddd;background:#111;border:1px solid #444;font:14px/1.6 Arial,sans-serif">SceneShift displays its editor after JavaScript is enabled. This page also contains the guide and product information for visitors who do not run scripts.</div></noscript>'
    );

    html = html.replace(/<title>[\s\S]*?<\/title>/i, "<title>" + escapeHtml(title) + "</title>");
    html = html.replace(
      /<meta name="description" content="[^"]*"\s*\/?\s*>/i,
      '<meta name="description" content="' + escapeHtml(description) + '" />'
    );
    html = html.replace(
      /<meta property="og:title" content="[^"]*"\s*\/?\s*>/i,
      '<meta property="og:title" content="' + escapeHtml(title) + '" />'
    );
    html = html.replace(
      /<meta property="og:description" content="[^"]*"\s*\/?\s*>/i,
      '<meta property="og:description" content="' + escapeHtml(description) + '" />'
    );
    html = html.replace("</head>", '<link rel="canonical" href="' + canonical + '" />\n  </head>');

    const output = route === "/" ? path.join(dist, "index.html") : path.join(dist, route.slice(1), "index.html");
    await mkdir(path.dirname(output), { recursive: true });
    await writeFile(output, html, "utf8");
    console.log("Pre-rendered " + route + " -> " + path.relative(root, output));
  }
} finally {
  await vite.close();
}

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll('"', "&quot;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;");
}
