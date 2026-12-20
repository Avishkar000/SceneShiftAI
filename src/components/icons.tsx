import type { SVGProps } from "react";

type P = SVGProps<SVGSVGElement> & { size?: number };

function base({ size = 16, ...props }: P) {
  return {
    width: size,
    height: size,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.7,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    ...props,
  };
}

export const IconUpload = (p: P) => (
  <svg {...base(p)}>
    <path d="M12 15V4m0 0 4 4m-4-4L8 8" />
    <path d="M4 15.5v2A2.5 2.5 0 0 0 6.5 20h11a2.5 2.5 0 0 0 2.5-2.5v-2" />
  </svg>
);

export const IconImage = (p: P) => (
  <svg {...base(p)}>
    <rect x="3.5" y="4.5" width="17" height="15" rx="2.5" />
    <circle cx="9" cy="10" r="1.6" />
    <path d="m4.5 17 4.6-4.4a1.5 1.5 0 0 1 2.1 0l5.8 5.6M14.5 15l1.9-1.8a1.5 1.5 0 0 1 2.1 0l1 1" />
  </svg>
);

export const IconSwatch = (p: P) => (
  <svg {...base(p)}>
    <path d="M12 3.5a8.5 8.5 0 1 0 0 17c1.2 0 2-.9 2-2 0-.6-.3-1-.3-1.6 0-1.1.9-2 2-2h1.6a3.2 3.2 0 0 0 3.2-3.2c0-4.6-3.9-8.2-8.5-8.2Z" />
    <circle cx="7.6" cy="10.2" r="1.15" fill="currentColor" stroke="none" />
    <circle cx="12" cy="7.6" r="1.15" fill="currentColor" stroke="none" />
    <circle cx="16.4" cy="10.2" r="1.15" fill="currentColor" stroke="none" />
  </svg>
);

export const IconGradient = (p: P) => (
  <svg {...base(p)}>
    <rect x="4" y="4" width="16" height="16" rx="3" />
    <path d="M4 12h16M8 7.5h.01M12 7.5h.01M16 7.5h.01M8 16.5h8" strokeWidth={1.4} />
  </svg>
);

export const IconEraser = (p: P) => (
  <svg {...base(p)}>
    <path d="m6.5 19 -3-3a2 2 0 0 1 0-2.8l8.2-8.2a2 2 0 0 1 2.8 0l4.5 4.5a2 2 0 0 1 0 2.8L12.8 19H6.5Z" />
    <path d="m8.5 9.5 6 6M6.5 19H20" />
  </svg>
);

export const IconDownload = (p: P) => (
  <svg {...base(p)}>
    <path d="M12 4v11m0 0 4-4m-4 4-4-4" />
    <path d="M4 16.5v1A2.5 2.5 0 0 0 6.5 20h11a2.5 2.5 0 0 0 2.5-2.5v-1" />
  </svg>
);

export const IconCopy = (p: P) => (
  <svg {...base(p)}>
    <rect x="8.5" y="8.5" width="12" height="12" rx="2.5" />
    <path d="M15.5 5.5v-.5A1.5 1.5 0 0 0 14 3.5H5A1.5 1.5 0 0 0 3.5 5v9A1.5 1.5 0 0 0 5 15.5h.5" />
  </svg>
);

export const IconCompare = (p: P) => (
  <svg {...base(p)}>
    <path d="M12 3v18" />
    <path d="M8.5 7.5 5 12l3.5 4.5M15.5 7.5 19 12l-3.5 4.5" />
  </svg>
);

export const IconRefresh = (p: P) => (
  <svg {...base(p)}>
    <path d="M20 12a8 8 0 1 1-2.4-5.7M20 4v4h-4" />
  </svg>
);

export const IconCheck = (p: P) => (
  <svg {...base(p)}>
    <path d="m5 12.5 4.5 4.5L19 7.5" />
  </svg>
);

export const IconX = (p: P) => (
  <svg {...base(p)}>
    <path d="m6 6 12 12M18 6 6 18" />
  </svg>
);

export const IconShield = (p: P) => (
  <svg {...base(p)}>
    <path d="M12 3.5 5 6v5.5c0 4.4 3 7.6 7 9 4-1.4 7-4.6 7-9V6l-7-2.5Z" />
    <path d="m9 11.8 2.2 2.2L15.4 9.6" />
  </svg>
);

export const IconFeather = (p: P) => (
  <svg {...base(p)}>
    <path d="M20.5 4.5c-4.5-1-9.5 1-12 4.5-2 2.8-2.6 6.4-2.9 9.5 3.1-.3 6.7-.9 9.5-2.9 3.5-2.5 5.4-7.6 5.4-11.1Z" />
    <path d="M4 20 16 8M9.5 14.5H14M7 17h3.5" strokeWidth={1.4} />
  </svg>
);

export const IconShadow = (p: P) => (
  <svg {...base(p)}>
    <circle cx="12" cy="10" r="5.5" />
    <path d="M12 4.5a5.5 5.5 0 0 1 0 11" fill="currentColor" stroke="none" opacity={0.55} />
    <ellipse cx="12" cy="19.5" rx="6.5" ry="1.4" fill="currentColor" stroke="none" opacity={0.4} />
  </svg>
);

export const IconScissors = (p: P) => (
  <svg {...base(p)}>
    <circle cx="6.5" cy="6.5" r="2.5" />
    <circle cx="6.5" cy="17.5" r="2.5" />
    <path d="M8.7 8.2 20 17M8.7 15.8 20 7" />
  </svg>
);

export const IconWand = (p: P) => (
  <svg {...base(p)}>
    <path d="m5 19 9.5-9.5m2-2L19 5" />
    <path d="M14.5 9.5 17 12M18.5 8.5 20 10M15 4.5l.7 1.8 1.8.7-1.8.7-.7 1.8-.7-1.8-1.8-.7 1.8-.7.7-1.8Z" strokeWidth={1.3} />
    <path d="M7 4l.5 1.3L8.8 5.8l-1.3.5L7 7.6l-.5-1.3-1.3-.5 1.3-.5L7 4Z" strokeWidth={1.2} />
  </svg>
);

export const IconAperture = (p: P) => (
  <svg {...base(p)}>
    <circle cx="12" cy="12" r="8.5" />
    <path d="M12 3.5 8.2 12l-4.9-2M12 3.5l3.8 8.5L20.7 10M8.2 12l8.1 4.7M3.5 12l8.5 3.8-2 4.9M20.5 12l-8.5 3.8" strokeWidth={1.2} />
  </svg>
);

export const IconPlus = (p: P) => (
  <svg {...base(p)}>
    <path d="M12 5v14M5 12h14" />
  </svg>
);

export const IconZap = (p: P) => (
  <svg {...base(p)}>
    <path d="M13 3 5 13.5h5.5L11 21l8-10.5h-5.5L13 3Z" />
  </svg>
);

/** Minimal monochrome brand mark. */
export const LogoMark = ({ size = 22, ...props }: P) => (
  <svg width={size} height={size} viewBox="0 0 28 28" fill="none" {...props}>
    <circle cx="14" cy="14" r="10.5" stroke="#ffffff" strokeWidth="1.6" opacity="0.92" />
    <circle cx="14" cy="14" r="5" stroke="#ffffff" strokeWidth="1.2" opacity="0.45" />
    <circle cx="14" cy="14" r="2" fill="#ffffff" />
  </svg>
);

export const IconArrowUpRight = (p: P) => (
  <svg {...base(p)}>
    <path d="M7 17 17 7M9 7h8v8" />
  </svg>
);

export const IconPlay = (p: P) => (
  <svg {...base(p)}>
    <path d="M8 6.5v11l9-5.5-9-5.5Z" fill="currentColor" stroke="none" />
  </svg>
);

export const IconPause = (p: P) => (
  <svg {...base(p)}>
    <rect x="7" y="6" width="3.5" height="12" rx="1" fill="currentColor" stroke="none" />
    <rect x="13.5" y="6" width="3.5" height="12" rx="1" fill="currentColor" stroke="none" />
  </svg>
);
