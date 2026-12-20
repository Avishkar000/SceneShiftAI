import { useEffect, useRef } from "react";

interface BurstDot {
  ox: number;
  oy: number;
  vx: number;
  vy: number;
  vz: number;
  x: number;
  y: number;
  z: number;
  size: number;
  alpha: number;
  life: number;
  maxLife: number;
  cool: boolean;
}

interface RippleRing {
  x: number;
  y: number;
  life: number;
  maxLife: number;
  maxRadius: number;
  tilt: number;
  angle: number;
}

/**
 * Full-viewport overlay rendering a smooth 3D spherical burst of glowing
 * white dots and a subtle tilted 3D ring on every click across the site.
 */
export default function ClickDotsBurst() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const prefersReduced = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    // Pre-render soft radial dot sprites for crisp 60fps glow without shadowBlur.
    const makeSprite = (inner: string, mid: string) => {
      const c = document.createElement("canvas");
      c.width = 32;
      c.height = 32;
      const g = c.getContext("2d")!;
      const grad = g.createRadialGradient(16, 16, 0, 16, 16, 16);
      grad.addColorStop(0, inner);
      grad.addColorStop(0.28, mid);
      grad.addColorStop(1, "rgba(255,255,255,0)");
      g.fillStyle = grad;
      g.fillRect(0, 0, 32, 32);
      return c;
    };

    const whiteSprite = makeSprite("rgba(255,255,255,1)", "rgba(255,255,255,0.45)");
    const iceSprite = makeSprite("rgba(235,244,255,1)", "rgba(180,210,255,0.4)");

    const dots: BurstDot[] = [];
    const rings: RippleRing[] = [];
    let rafId = 0;
    let running = false;
    let lastTime = 0;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(window.innerWidth * dpr);
      canvas.height = Math.floor(window.innerHeight * dpr);
      canvas.style.width = `${window.innerWidth}px`;
      canvas.style.height = `${window.innerHeight}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    window.addEventListener("resize", resize, { passive: true });

    const spawn = (x: number, y: number) => {
      const count = 34;
      for (let i = 0; i < count; i++) {
        // Fibonacci-distributed 3D spherical direction with gentle organic jitter.
        const phi = Math.acos(1 - (2 * (i + 0.5)) / count) + (Math.random() - 0.5) * 0.25;
        const theta = Math.PI * (1 + Math.sqrt(5)) * i + (Math.random() - 0.5) * 0.35;
        const speed = 75 + Math.random() * 145;

        const vx = Math.sin(phi) * Math.cos(theta) * speed;
        const vy = Math.sin(phi) * Math.sin(theta) * speed;
        const vz = Math.cos(phi) * speed;

        dots.push({
          ox: x,
          oy: y,
          vx,
          vy,
          vz,
          x: 0,
          y: 0,
          z: 0,
          size: 3.2 + Math.random() * 4.4,
          alpha: 0.72 + Math.random() * 0.28,
          life: 0,
          maxLife: 0.62 + Math.random() * 0.42,
          cool: i % 4 === 0,
        });
      }

      rings.push({
        x,
        y,
        life: 0,
        maxLife: 0.62,
        maxRadius: 56 + Math.random() * 18,
        tilt: 0.58 + Math.random() * 0.2,
        angle: (Math.random() - 0.5) * 0.6,
      });

      if (!running) {
        running = true;
        lastTime = performance.now();
        rafId = requestAnimationFrame(tick);
      }
    };

    const tick = (now: number) => {
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;

      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
      ctx.globalCompositeOperation = "lighter";

      const focal = 280;

      // Update & draw 3D tilted ripple rings.
      for (let i = rings.length - 1; i >= 0; i--) {
        const r = rings[i];
        r.life += dt;
        const t = r.life / r.maxLife;
        if (t >= 1) {
          rings.splice(i, 1);
          continue;
        }
        const eased = 1 - Math.pow(1 - t, 3);
        const rad = 6 + r.maxRadius * eased;
        const alpha = (1 - t) * (1 - t) * 0.42;

        ctx.save();
        ctx.translate(r.x, r.y);
        ctx.rotate(r.angle);
        ctx.beginPath();
        ctx.ellipse(0, 0, rad, rad * r.tilt, 0, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(255, 255, 255, ${alpha})`;
        ctx.lineWidth = 1.15;
        ctx.stroke();

        // Quick soft core flash at the very start.
        if (t < 0.35) {
          const coreAlpha = (1 - t / 0.35) * 0.55;
          const coreSize = 18 + t * 24;
          ctx.globalAlpha = coreAlpha;
          ctx.drawImage(whiteSprite, -coreSize / 2, -coreSize / 2, coreSize, coreSize);
          ctx.globalAlpha = 1;
        }
        ctx.restore();
      }

      // Update & draw 3D spherical burst dots.
      for (let i = dots.length - 1; i >= 0; i--) {
        const d = dots[i];
        d.life += dt;
        const t = d.life / d.maxLife;
        if (t >= 1) {
          dots.splice(i, 1);
          continue;
        }

        // Smooth exponential deceleration & gentle swirl rotation in 3D space.
        const drag = Math.exp(-3.1 * dt);
        d.vx *= drag;
        d.vy *= drag;
        d.vz *= drag;

        // Subtle Y-axis spin gives the burst a palpable 3D orbital feel.
        const spin = dt * 0.85;
        const cos = Math.cos(spin);
        const sin = Math.sin(spin);
        const nx = d.x * cos - d.z * sin;
        const nz = d.x * sin + d.z * cos;
        d.x = nx + d.vx * dt;
        d.y += d.vy * dt - 8 * dt; // faint upward drift
        d.z = nz + d.vz * dt;

        const perspective = focal / Math.max(80, focal + d.z);
        const sx = d.ox + d.x * perspective;
        const sy = d.oy + d.y * perspective;

        const fade = Math.pow(1 - t, 1.55);
        const depthAlpha = Math.max(0.2, Math.min(1.25, perspective));
        const alpha = Math.min(1, d.alpha * fade * depthAlpha);
        const drawSize = d.size * perspective * (0.65 + 0.55 * (1 - t));

        ctx.globalAlpha = alpha;
        ctx.drawImage(
          d.cool ? iceSprite : whiteSprite,
          sx - drawSize,
          sy - drawSize,
          drawSize * 2,
          drawSize * 2
        );
      }

      ctx.globalAlpha = 1;
      ctx.globalCompositeOperation = "source-over";

      if (dots.length > 0 || rings.length > 0) {
        rafId = requestAnimationFrame(tick);
      } else {
        running = false;
      }
    };

    const onPointerDown = (e: PointerEvent) => {
      if (e.button !== 0 && e.pointerType === "mouse") return;
      spawn(e.clientX, e.clientY);
    };

    window.addEventListener("pointerdown", onPointerDown, { passive: true });

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointerdown", onPointerDown);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[9999]"
    />
  );
}
