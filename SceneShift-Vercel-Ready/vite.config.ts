import path from "path";
import { fileURLToPath } from "url";
import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig, loadEnv } from "vite";
import { viteSingleFile } from "vite-plugin-singlefile";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), "");
  const adsenseVerificationMeta = {
    name: "adsense-verification-meta",
    transformIndexHtml(html: string) {
      const publisherId = env.VITE_ADSENSE_CLIENT_ID?.trim();
      if (!publisherId || !/^ca-pub-\d{16}$/.test(publisherId)) return html;
      const tag = `<meta name="google-adsense-account" content="${publisherId}" />`;
      return html.replace("</head>", `  ${tag}\n  </head>`);
    },
    generateBundle() {
      const publisherId = env.VITE_ADSENSE_CLIENT_ID?.trim();
      if (!publisherId || !/^ca-pub-\d{16}$/.test(publisherId)) return;
      const adsTxtPublisherId = publisherId.replace(/^ca-/, "");
      this.emitFile({
        type: "asset",
        fileName: "ads.txt",
        source: `google.com, ${adsTxtPublisherId}, DIRECT, f08c47fec0942fa0\n`,
      });
    },
  };

  return {
    plugins: [react(), tailwindcss(), viteSingleFile(), adsenseVerificationMeta],
    resolve: {
      alias: {
        "@": path.resolve(__dirname, "src"),
      },
    },
  };
});
