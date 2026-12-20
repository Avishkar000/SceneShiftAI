import { useEffect, useRef } from "react";

interface Star {
  x: number;
  y: number;
  z: number;
  size: number;
  speed: number;
  phase: number;
  baseAlpha: number;
}

/**
 * Subtle, plain, professional 3D drifting white dots field rendered across
 * the entire page background behind UI content.
 */
export default function AmbientDotsBackground() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const prefersReduced = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const sprite = document.createElement("canvas");
    sprite.width = 24;
    sprite.height = 24;
    const sg = sprite.getContext("2d")!;
    const grad = sg.createRadialGradient(12, 12, 0, 12, 12, 12);
    grad.addColorStop(0, "rgba(255,255,255,1)");
    grad.addColorStop(0.32, "rgba(235,244,255,0.42)");
    grad.addColorStop(1, "rgba(255,255,255,0)");
    sg.fillStyle = grad;
    sg.fillRect(0, 0, 24, 24);

    let width = window.innerWidth;
    let height = window.innerHeight;
    let pointerX = 0;
    let pointerY = 0;
    let smoothX = 0;
    let smoothY = 0;
    let clickPulse = 0;

    const stars: Star[] = [];
    const COUNT = 115;

    for (let i = 0; i < COUNT; i++) {
      stars.push({
        x: (Math.random() - 0.5) * 2.2,
        y: (Math.random() - 0.5) * 2.2,
        z: 0.25 + Math.random() * 1.45,
        size: 1.4 + Math.random() * 2.6,
        speed: 0.025 + Math.random() * 0.045,
        phase: Math.random() * Math.PI * 2,
        baseAlpha: 0.16 + Math.random() * 0.36,
      });
    }

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    window.addEventListener("resize", resize, { passive: true });

    const onMove = (e: PointerEvent) => {
      pointerX = (e.clientX / Math.max(1, width) - 0.5) * 2;
      pointerY = (e.clientY / Math.max(1, height) - 0.5) * 2;
    };
    const onDown = () => {
      clickPulse = 1;
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerdown", onDown, { passive: true });

    let rafId = 0;
    let prev = performance.now();
    let elapsed = 0;

    const render = (now: number) => {
      const dt = Math.min((now - prev) / 1000, 0.05);
      prev = now;
      elapsed += dt;

      smoothX += (pointerX - smoothX) * Math.min(1, dt * 3);
      smoothY += (pointerY - smoothY) * Math.min(1, dt * 3);
      clickPulse *= Math.exp(-3.2 * dt);

      const scrollOffset = window.scrollY * 0.00045;
      ctx.clearRect(0, 0, width, height);

      for (let i = 0; i < stars.length; i++) {
        const s = stars[i];
        if (!prefersReduced) {
          s.z -= s.speed * dt * (1 + clickPulse * 1.4);
          if (s.z < 0.2) {
            s.z = 1.68;
            s.x = (Math.random() - 0.5) * 2.2;
            s.y = (Math.random() - 0.5) * 2.2;
          }
        }

        const p = 1 / s.z;
        const px = width * 0.5 + (s.x - smoothX * 0.14) * width * 0.42 * p;
        const py = height * 0.5 + ((s.y - scrollOffset - smoothY * 0.12) * height * 0.42 * p) % (height * 1.4);

        if (px < -20 || px > width + 20 || py < -20 || py > height + 20) continue;

        const twinkle = prefersReduced ? 1 : 0.72 + 0.28 * Math.sin(elapsed * 1.8 + s.phase);
        const depthFade = Math.min(1, (1.7 - s.z) * 1.2) * Math.min(1, (s.z - 0.18) * 3.5);
        const alpha = Math.min(0.62, s.baseAlpha * twinkle * depthFade * (1 + clickPulse * 0.35));
        const size = s.size * Math.min(2.1, p * 0.85);

        ctx.globalAlpha = alpha;
        ctx.drawImage(sprite, px - size, py - size, size * 2, size * 2);
      }

      ctx.globalAlpha = 1;
      if (!prefersReduced) {
        rafId = requestAnimationFrame(render);
      }
    };

    rafId = requestAnimationFrame(render);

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
      className="pointer-events-none fixed inset-0 z-0 opacity-85"
    />
  );
}
