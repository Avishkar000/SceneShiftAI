import { useEffect, useRef } from "react";

interface SphereDot {
  x: number;
  y: number;
  z: number;
  phase: number;
  size: number;
}

interface LoadingDots3DProps {
  size?: number;
  dotCount?: number;
  variant?: "sphere" | "globe";
  playing?: boolean;
  className?: string;
}

/**
 * Smooth 3D white dots animation used during loading/generating states and for
 * the interactive monochrome wireframe + dot globe showcase.
 */
export default function LoadingDots3D({
  size = 180,
  dotCount = 190,
  variant = "sphere",
  playing = true,
  className = "",
}: LoadingDots3DProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.floor(size * dpr);
    canvas.height = Math.floor(size * dpr);
    canvas.style.width = `${size}px`;
    canvas.style.height = `${size}px`;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    // Pre-bake soft white glow dot sprite.
    const sprite = document.createElement("canvas");
    sprite.width = 24;
    sprite.height = 24;
    const sg = sprite.getContext("2d")!;
    const grad = sg.createRadialGradient(12, 12, 0, 12, 12, 12);
    grad.addColorStop(0, "rgba(255,255,255,1)");
    grad.addColorStop(0.32, "rgba(255,255,255,0.55)");
    grad.addColorStop(1, "rgba(255,255,255,0)");
    sg.fillStyle = grad;
    sg.fillRect(0, 0, 24, 24);

    // Distribute points evenly on a unit sphere via Fibonacci lattice.
    const dots: SphereDot[] = [];
    const golden = Math.PI * (3 - Math.sqrt(5));
    for (let i = 0; i < dotCount; i++) {
      const y = 1 - (i / Math.max(1, dotCount - 1)) * 2;
      const radiusAtY = Math.sqrt(Math.max(0, 1 - y * y));
      const theta = golden * i;
      dots.push({
        x: Math.cos(theta) * radiusAtY,
        y,
        z: Math.sin(theta) * radiusAtY,
        phase: (i / dotCount) * Math.PI * 2,
        size: variant === "globe" ? 1.5 + (i % 3) * 0.45 : 2.1 + (i % 4) * 0.55,
      });
    }

    let rafId = 0;
    let time = 0;
    let last = performance.now();
    let clickRipple = 0;

    const onClick = () => {
      clickRipple = 1;
    };
    canvas.addEventListener("pointerdown", onClick, { passive: true });

    const drawWireframeGlobe = (
      cx: number,
      cy: number,
      r: number,
      rotY: number,
      rotX: number,
      focal: number
    ) => {
      const cosY = Math.cos(rotY);
      const sinY = Math.sin(rotY);
      const cosX = Math.cos(rotX);
      const sinX = Math.sin(rotX);

      const project = (x: number, y: number, z: number) => {
        const x1 = x * cosY - z * sinY;
        const z1 = x * sinY + z * cosY;
        const y2 = y * cosX - z1 * sinX;
        const z2 = y * sinX + z1 * cosX;
        const scale = focal / (focal + z2 * r);
        return { sx: cx + x1 * r * scale, sy: cy + y2 * r * scale, z: z2 };
      };

      // Subtle rim glow behind globe.
      const rim = ctx.createRadialGradient(cx, cy - r * 0.25, r * 0.65, cx, cy, r * 1.18);
      rim.addColorStop(0, "rgba(255,255,255,0)");
      rim.addColorStop(0.75, "rgba(220,235,255,0.06)");
      rim.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = rim;
      ctx.beginPath();
      ctx.arc(cx, cy, r * 1.18, 0, Math.PI * 2);
      ctx.fill();

      // Latitude rings.
      ctx.lineWidth = 0.75;
      const lats = [-60, -40, -20, 0, 20, 40, 60];
      for (const latDeg of lats) {
        const lat = (latDeg * Math.PI) / 180;
        const ringR = Math.cos(lat);
        const y = Math.sin(lat);
        ctx.beginPath();
        let started = false;
        for (let s = 0; s <= 72; s++) {
          const lon = (s / 72) * Math.PI * 2;
          const p = project(Math.cos(lon) * ringR, y, Math.sin(lon) * ringR);
          if (p.z < 0.12) {
            if (!started) {
              ctx.moveTo(p.sx, p.sy);
              started = true;
            } else {
              ctx.lineTo(p.sx, p.sy);
            }
          } else {
            started = false;
          }
        }
        ctx.strokeStyle = "rgba(255,255,255,0.2)";
        ctx.stroke();
      }

      // Longitude meridians.
      const lonCount = 12;
      for (let m = 0; m < lonCount; m++) {
        const lon = (m / lonCount) * Math.PI * 2;
        ctx.beginPath();
        let started = false;
        for (let s = 0; s <= 64; s++) {
          const lat = -Math.PI / 2 + (s / 64) * Math.PI;
          const p = project(Math.cos(lat) * Math.cos(lon), Math.sin(lat), Math.cos(lat) * Math.sin(lon));
          if (p.z < 0.12) {
            if (!started) {
              ctx.moveTo(p.sx, p.sy);
              started = true;
            } else {
              ctx.lineTo(p.sx, p.sy);
            }
          } else {
            started = false;
          }
        }
        ctx.strokeStyle = "rgba(255,255,255,0.16)";
        ctx.stroke();
      }

      // Crisp outer silhouette ring.
      ctx.beginPath();
      ctx.arc(cx, cy, r * 1.005, 0, Math.PI * 2);
      ctx.strokeStyle = "rgba(255,255,255,0.26)";
      ctx.lineWidth = 1;
      ctx.stroke();
    };

    const draw = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      if (playing) time += dt;
      clickRipple *= Math.exp(-3 * dt);

      ctx.clearRect(0, 0, size, size);

      const cx = size / 2;
      const cy = size / 2;
      const r = size * (variant === "globe" ? 0.42 : 0.34);
      const focal = size * 2.4;

      const rotY = time * (variant === "globe" ? 0.24 : 0.72);
      const rotX = variant === "globe" ? 0.34 : 0.42 + Math.sin(time * 0.55) * 0.18;

      if (variant === "globe") {
        drawWireframeGlobe(cx, cy, r, rotY, rotX, focal);
      } else {
        // Subtle outer soft halo and tilted orbital rings for loading sphere.
        const glow = ctx.createRadialGradient(cx, cy, r * 0.15, cx, cy, r * 1.45);
        glow.addColorStop(0, "rgba(255,255,255,0.12)");
        glow.addColorStop(0.55, "rgba(200,220,255,0.04)");
        glow.addColorStop(1, "rgba(0,0,0,0)");
        ctx.fillStyle = glow;
        ctx.beginPath();
        ctx.arc(cx, cy, r * 1.45, 0, Math.PI * 2);
        ctx.fill();

        // Dual smooth orbital wireframe ellipses.
        ctx.save();
        ctx.translate(cx, cy);
        for (const [ang, tilt, speed] of [
          [0.45, 0.32, 0.9],
          [-0.68, 0.26, -0.7],
        ]) {
          ctx.save();
          ctx.rotate(ang + time * speed * 0.25);
          ctx.beginPath();
          ctx.ellipse(0, 0, r * 1.24, r * tilt, 0, 0, Math.PI * 2);
          ctx.strokeStyle = "rgba(255,255,255,0.16)";
          ctx.lineWidth = 0.85;
          ctx.stroke();

          // Moving luminous white node riding the orbit ring.
          const orbA = time * speed * 1.8;
          const ox = Math.cos(orbA) * r * 1.24;
          const oy = Math.sin(orbA) * r * tilt;
          ctx.drawImage(sprite, ox - 6, oy - 6, 12, 12);
          ctx.restore();
        }
        ctx.restore();
      }

      const cosY = Math.cos(rotY);
      const sinY = Math.sin(rotY);
      const cosX = Math.cos(rotX);
      const sinX = Math.sin(rotX);

      ctx.globalCompositeOperation = "lighter";

      const projected = [];
      for (let i = 0; i < dots.length; i++) {
        const d = dots[i];
        const wave =
          variant === "globe"
            ? 1 + clickRipple * 0.08 * Math.sin(d.phase * 3 + time * 8)
            : 0.93 + 0.1 * Math.sin(time * 2.6 + d.phase * 3.0) + clickRipple * 0.12;

        const x = d.x * wave;
        const y = d.y * wave;
        const z = d.z * wave;

        const x1 = x * cosY - z * sinY;
        const z1 = x * sinY + z * cosY;
        const y2 = y * cosX - z1 * sinX;
        const z2 = y * sinX + z1 * cosX;

        const scale = focal / (focal + z2 * r);
        projected.push({
          sx: cx + x1 * r * scale,
          sy: cy + y2 * r * scale,
          z: z2,
          scale,
          size: d.size,
          phase: d.phase,
        });
      }

      // Depth-sort back to front for crisp 3D clarity.
      projected.sort((a, b) => b.z - a.z);

      for (let i = 0; i < projected.length; i++) {
        const p = projected[i];
        const depth = (1 - p.z) * 0.5; // 0 = back, 1 = front
        const alpha =
          variant === "globe"
            ? Math.max(0.05, Math.min(0.9, Math.pow(depth, 1.35) * 0.92))
            : Math.max(0.12, Math.min(1, 0.18 + Math.pow(depth, 1.1) * 0.85));
        const s = p.size * p.scale * (0.72 + depth * 0.65);

        ctx.globalAlpha = alpha * (0.85 + 0.15 * Math.sin(time * 3 + p.phase));
        ctx.drawImage(sprite, p.sx - s, p.sy - s, s * 2, s * 2);
      }

      ctx.globalAlpha = 1;
      ctx.globalCompositeOperation = "source-over";

      rafId = requestAnimationFrame(draw);
    };

    rafId = requestAnimationFrame(draw);

    return () => {
      cancelAnimationFrame(rafId);
      canvas.removeEventListener("pointerdown", onClick);
    };
  }, [size, dotCount, variant, playing]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={`block ${className}`}
    />
  );
}
