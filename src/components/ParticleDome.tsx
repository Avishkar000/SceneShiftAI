import { useEffect, useRef } from "react";

interface DomeDot {
  u: number; // -1..1 across dome
  v: number; // -1..1 front..back
  angle: number;
  ring: number;
  size: number;
  phase: number;
  tint: number; // 0 = pure white, 1 = soft ice blue, 2 = bright sparkle
  jitterX: number;
  jitterY: number;
  jitterZ: number;
}

interface Impulse {
  x: number; // normalized -1..1
  y: number; // normalized -1..1
  t: number;
}

/**
 * Hero 3D particle dome inspired by the reference video: thousands of smooth
 * glowing white & ice-silver dots forming an undulating spherical horizon with
 * a luminous crest flare, responding to cursor movement and every click.
 */
export default function ParticleDome({ className = "" }: { className?: string }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const prefersReduced = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const makeDotSprite = (c0: string, c1: string, c2: string) => {
      const c = document.createElement("canvas");
      c.width = 32;
      c.height = 32;
      const g = c.getContext("2d")!;
      const grad = g.createRadialGradient(16, 16, 0, 16, 16, 16);
      grad.addColorStop(0, c0);
      grad.addColorStop(0.24, c1);
      grad.addColorStop(0.58, c2);
      grad.addColorStop(1, "rgba(0,0,0,0)");
      g.fillStyle = grad;
      g.fillRect(0, 0, 32, 32);
      return c;
    };

    const sprites = [
      makeDotSprite("rgba(255,255,255,1)", "rgba(255,255,255,0.6)", "rgba(220,235,255,0.12)"),
      makeDotSprite("rgba(235,244,255,1)", "rgba(165,205,255,0.55)", "rgba(110,165,245,0.12)"),
      makeDotSprite("rgba(255,255,255,1)", "rgba(255,255,255,0.85)", "rgba(200,225,255,0.22)"),
    ];

    // Precompute dome surface points (Fibonacci + dense ridge layers).
    const dots: DomeDot[] = [];
    const TOTAL = 2300;
    const goldenAngle = Math.PI * (3 - Math.sqrt(5));

    for (let i = 0; i < TOTAL; i++) {
      const t = i / TOTAL;
      // Concentrate slightly more dots toward the outer arched crest for dramatic silhouette.
      const r = Math.pow(t, 0.56);
      const theta = i * goldenAngle;

      const x = r * Math.cos(theta);
      const z = r * Math.sin(theta);

      // Only keep upper/front hemisphere portion so it frames like a sweeping horizon dome.
      if (z < -0.68 && Math.random() > 0.35) continue;

      const rand = Math.random();
      const tint = rand < 0.54 ? 0 : rand < 0.88 ? 1 : 2;

      dots.push({
        u: x,
        v: z,
        angle: theta,
        ring: r,
        size: tint === 2 ? 4.4 + Math.random() * 4.2 : 2.1 + Math.random() * 3.1,
        phase: Math.random() * Math.PI * 2,
        tint,
        jitterX: (Math.random() - 0.5) * 0.035,
        jitterY: (Math.random() - 0.5) * 0.045,
        jitterZ: (Math.random() - 0.5) * 0.035,
      });
    }

    // Extra crisp crest ridge particles for that luminous planet-horizon arch.
    for (let i = 0; i < 420; i++) {
      const frac = i / 419;
      const u = (frac - 0.5) * 2.02;
      const v = (Math.random() - 0.5) * 0.55;
      dots.push({
        u,
        v,
        angle: frac * Math.PI,
        ring: Math.min(1, Math.hypot(u, v)),
        size: 1.9 + Math.random() * 3.2,
        phase: Math.random() * Math.PI * 2,
        tint: Math.random() < 0.65 ? 0 : 1,
        jitterX: (Math.random() - 0.5) * 0.02,
        jitterY: (Math.random() - 0.5) * 0.025,
        jitterZ: (Math.random() - 0.5) * 0.02,
      });
    }

    let width = 1280;
    let height = 720;
    let targetMouseX = 0;
    let targetMouseY = 0;
    let mouseX = 0;
    let mouseY = 0;
    const impulses: Impulse[] = [];

    const resize = () => {
      const parent = canvas.parentElement;
      const rect = parent ? parent.getBoundingClientRect() : { width: window.innerWidth, height: window.innerHeight };
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = Math.max(320, rect.width);
      height = Math.max(320, rect.height);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    window.addEventListener("resize", resize, { passive: true });

    const onMove = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      targetMouseX = ((e.clientX - rect.left) / Math.max(1, rect.width) - 0.5) * 2;
      targetMouseY = ((e.clientY - rect.top) / Math.max(1, rect.height) - 0.5) * 2;
    };

    const onDown = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      if (e.clientY < rect.top || e.clientY > rect.bottom + 180) return;
      impulses.push({
        x: ((e.clientX - rect.left) / Math.max(1, rect.width) - 0.5) * 2,
        y: ((e.clientY - rect.top) / Math.max(1, rect.height) - 0.5) * 2,
        t: 0,
      });
      if (impulses.length > 5) impulses.shift();
    };

    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerdown", onDown, { passive: true });

    let rafId = 0;
    let last = performance.now();
    let time = 0;

    const frame = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      if (!prefersReduced) time += dt;

      mouseX += (targetMouseX - mouseX) * Math.min(1, dt * 4.5);
      mouseY += (targetMouseY - mouseY) * Math.min(1, dt * 4.5);

      for (let i = impulses.length - 1; i >= 0; i--) {
        impulses[i].t += dt;
        if (impulses[i].t > 1.8) impulses.splice(i, 1);
      }

      ctx.clearRect(0, 0, width, height);

      // Soft ambient horizon glow behind the white dot dome.
      const cx = width * 0.5;
      const apexY = height * 0.16;
      const domeRadiusX = Math.min(width * 0.54, 680);
      const domeRadiusY = Math.min(height * 0.58, 360);

      const bgGlow = ctx.createRadialGradient(
        cx + mouseX * 18,
        apexY + domeRadiusY * 0.36,
        10,
        cx,
        apexY + domeRadiusY * 0.52,
        domeRadiusX * 0.92
      );
      bgGlow.addColorStop(0, "rgba(180, 212, 255, 0.18)");
      bgGlow.addColorStop(0.32, "rgba(105, 155, 235, 0.09)");
      bgGlow.addColorStop(0.68, "rgba(50, 85, 150, 0.03)");
      bgGlow.addColorStop(1, "rgba(0, 0, 0, 0)");
      ctx.fillStyle = bgGlow;
      ctx.fillRect(0, 0, width, height);

      ctx.globalCompositeOperation = "lighter";

      const focal = 620;
      const yaw = mouseX * 0.16 + Math.sin(time * 0.22) * 0.08;
      const pitch = 0.28 + mouseY * 0.06;
      const cosY = Math.cos(yaw);
      const sinY = Math.sin(yaw);
      const cosP = Math.cos(pitch);
      const sinP = Math.sin(pitch);

      for (let i = 0; i < dots.length; i++) {
        const d = dots[i];
        const rx = d.u + d.jitterX;
        const rz = d.v + d.jitterZ;
        const dist2 = rx * rx + rz * rz;
        if (dist2 > 1.25) continue;

        // Smooth spherical dome curvature.
        const domeY = Math.sqrt(Math.max(0, 1.18 - dist2 * 0.88)) - 0.55;

        // Layered harmonic ocean/silk waves across the dome.
        const wave1 = Math.sin(rx * 3.1 + time * 0.85 + rz * 1.4) * 0.085;
        const wave2 = Math.cos(rz * 2.8 - time * 0.65 - rx * 1.9) * 0.065;
        const wave3 = Math.sin(Math.hypot(rx, rz) * 5.2 - time * 1.15) * 0.035;

        // Subtle interactive lift near the pointer.
        const dxM = rx - mouseX * 0.85;
        const dyM = rz - mouseY * 0.45;
        const mouseLift = Math.exp(-(dxM * dxM + dyM * dyM) * 3.4) * 0.16;

        // Global click ripple waves propagating smoothly across the 3D dome.
        let ripple = 0;
        for (let j = 0; j < impulses.length; j++) {
          const imp = impulses[j];
          const dd = Math.hypot(rx - imp.x * 0.9, rz - (imp.y + 0.15) * 0.7);
          const waveFront = imp.t * 1.45;
          const band = Math.exp(-Math.pow((dd - waveFront) * 5.2, 2));
          ripple += band * Math.exp(-imp.t * 1.8) * 0.28;
        }

        const wx = rx * domeRadiusX;
        const wy = -(domeY + wave1 + wave2 + wave3 + mouseLift + ripple + d.jitterY) * domeRadiusY;
        const wz = rz * domeRadiusX * 0.62;

        // Rotate in 3D space.
        const x1 = wx * cosY - wz * sinY;
        const z1 = wx * sinY + wz * cosY;
        const y2 = wy * cosP - z1 * sinP;
        const z2 = wy * sinP + z1 * cosP;

        const scale = focal / Math.max(120, focal + z2 + 210);
        const sx = cx + x1 * scale;
        const sy = apexY + domeRadiusY * 0.72 + y2 * scale;

        // Fade bottom smoothly into pure #000000.
        const bottomFade = Math.max(0, Math.min(1, (height * 0.82 - sy) / (height * 0.34)));
        const edgeFade = Math.max(0, Math.min(1, (1.16 - Math.sqrt(dist2)) * 2.2));
        if (bottomFade <= 0.01 || edgeFade <= 0.01) continue;

        const sparkle =
          d.tint === 2
            ? 0.65 + 0.35 * Math.sin(time * 2.8 + d.phase)
            : 0.78 + 0.22 * Math.sin(time * 1.5 + d.phase);

        const crestBoost = 1 + Math.max(0, (0.36 - Math.abs(sx - cx) / domeRadiusX)) * 0.45 + ripple * 2.2;
        const alpha = Math.min(
          1,
          (0.24 + scale * 0.76) * bottomFade * edgeFade * sparkle * crestBoost * 0.9
        );
        const size = d.size * scale * (1 + ripple * 0.8);

        ctx.globalAlpha = alpha;
        ctx.drawImage(sprites[d.tint], sx - size, sy - size, size * 2, size * 2);
      }

      // Signature luminous star flare at the top apex crest (matching the Astra video!).
      const flareX = cx + mouseX * 14;
      const flareY = apexY + domeRadiusY * 0.06 + Math.sin(time * 0.9) * 3;
      const flarePulse = 0.88 + 0.12 * Math.sin(time * 2.1);

      const coreGlow = ctx.createRadialGradient(flareX, flareY, 0, flareX, flareY, 92 * flarePulse);
      coreGlow.addColorStop(0, "rgba(255,255,255,0.95)");
      coreGlow.addColorStop(0.08, "rgba(225,240,255,0.72)");
      coreGlow.addColorStop(0.28, "rgba(155,198,255,0.22)");
      coreGlow.addColorStop(1, "rgba(0,0,0,0)");
      ctx.globalAlpha = 0.95;
      ctx.fillStyle = coreGlow;
      ctx.beginPath();
      ctx.arc(flareX, flareY, 92 * flarePulse, 0, Math.PI * 2);
      ctx.fill();

      // Delicate horizontal & vertical optical glint rays.
      ctx.globalAlpha = 0.55 * flarePulse;
      const hGrad = ctx.createLinearGradient(flareX - 150, flareY, flareX + 150, flareY);
      hGrad.addColorStop(0, "rgba(255,255,255,0)");
      hGrad.addColorStop(0.5, "rgba(255,255,255,0.95)");
      hGrad.addColorStop(1, "rgba(255,255,255,0)");
      ctx.fillStyle = hGrad;
      ctx.fillRect(flareX - 150, flareY - 0.75, 300, 1.5);

      const vGrad = ctx.createLinearGradient(flareX, flareY - 82, flareX, flareY + 82);
      vGrad.addColorStop(0, "rgba(255,255,255,0)");
      vGrad.addColorStop(0.5, "rgba(255,255,255,0.9)");
      vGrad.addColorStop(1, "rgba(255,255,255,0)");
      ctx.fillStyle = vGrad;
      ctx.fillRect(flareX - 0.75, flareY - 82, 1.5, 164);

      ctx.globalAlpha = 1;
      ctx.globalCompositeOperation = "source-over";

      if (!prefersReduced) {
        rafId = requestAnimationFrame(frame);
      }
    };

    rafId = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerdown", onDown);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={`pointer-events-none block h-full w-full ${className}`}
    />
  );
}
