import { LogoMark } from "./icons";

const COLUMNS = [
  {
    heading: "Studio",
    links: [
      ["Background Changer", "/#studio"],
      ["3D Particle Preview", "/#showcase"],
      ["Workflow", "/#workflow"],
      ["Technical Overview", "/#details"],
    ],
  },
  {
    heading: "Resources",
    links: [
      ["How it works", "/how-it-works"],
      ["Editing guides", "/guides"],
      ["About", "/about"],
      ["Contact", "/contact"],
    ],
  },
  {
    heading: "Capabilities",
    links: [
      ["On-device AI Cutouts", "/#details"],
      ["18 Studio Papers", "/#studio"],
      ["Custom Scene Blur", "/#studio"],
      ["PNG & JPG Export", "/#workflow"],
    ],
  },
  {
    heading: "Legal",
    links: [
      ["Privacy Policy", "/privacy-policy"],
      ["Terms & Conditions", "/terms"],
      ["Disclaimer", "/disclaimer"],
    ],
  },
] as const;

export default function FooterStrip() {
  return (
    <footer className="relative z-10 border-t border-white/[0.08] bg-black">
      <div className="mx-auto w-full max-w-[1280px] px-5 pb-12 pt-16 sm:px-8">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
          {COLUMNS.map((col) => (
            <div key={col.heading}>
              <h3 className="text-[13px] font-medium text-zinc-400">{col.heading}</h3>
              <ul className="mt-4 space-y-2.5">
                {col.links.map(([label, href]) => (
                  <li key={label}>
                    <a
                      href={href}
                      className="text-[13.5px] text-zinc-300 transition-colors hover:text-white"
                    >
                      {label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-14 flex flex-wrap items-center justify-between gap-4 border-t border-white/[0.08] pt-6 text-[12.5px] text-zinc-500">
          <div className="flex items-center gap-2.5">
            <LogoMark size={16} />
            <span className="text-zinc-300">SceneShift</span>
            <span>·</span>
            <span>Created by Avishkar</span>
          </div>

          <div className="flex items-center gap-3">
            <span className="rounded-full border border-white/12 px-3 py-1 text-[11.5px] text-zinc-400">
              100% browser-based · ONNX-WASM
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
}
