import { useEffect, useRef } from "react";

const CELL = 30;
const ACCENT = "42, 77, 255"; // entspricht --accent (#2A4DFF)

/**
 * "Living Grid" — vanilla Canvas. Visualisiert digitale Intelligenz als
 * lebendes Modul-Raster über dunklem Grund. Bei prefers-reduced-motion:
 * statisches schwaches Punktraster, keine Animation.
 */
export default function LivingGrid() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const parent = canvas.parentElement;
    if (!parent) return;
    // Pointer-Events am gesamten Hero erfassen (Inhalt liegt über dem Canvas).
    const interactionTarget: HTMLElement = parent.closest("section") ?? parent;

    const reduceMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    let dpr = Math.min(window.devicePixelRatio || 1, 2);
    let cols = 0;
    let rows = 0;
    let cssW = 0;
    let cssH = 0;
    let raf = 0;
    let t = 0;
    const mouse = { x: -9999, y: -9999 };

    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      cssW = parent.clientWidth;
      cssH = parent.clientHeight;
      canvas.width = Math.floor(cssW * dpr);
      canvas.height = Math.floor(cssH * dpr);
      canvas.style.width = `${cssW}px`;
      canvas.style.height = `${cssH}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      cols = Math.ceil(cssW / CELL);
      rows = Math.ceil(cssH / CELL);
      if (reduceMotion) drawStatic();
    };

    // Statisches Raster für reduced-motion.
    const drawStatic = () => {
      ctx.clearRect(0, 0, cssW, cssH);
      ctx.fillStyle = "rgba(255,255,255,0.05)";
      for (let x = 0; x <= cols; x++) {
        for (let y = 0; y <= rows; y++) {
          ctx.fillRect(x * CELL, y * CELL, 2, 2);
        }
      }
    };

    const frame = () => {
      t += 0.0065;
      ctx.clearRect(0, 0, cssW, cssH);
      for (let x = 0; x <= cols; x++) {
        for (let y = 0; y <= rows; y++) {
          const px = x * CELL;
          const py = y * CELL;
          const wave =
            Math.sin(x * 0.45 + t * 1.6) +
            Math.cos(y * 0.5 - t * 1.2) +
            Math.sin((x + y) * 0.3 + t);
          let e = Math.pow((wave + 3) / 6, 3) * 0.5;
          const dx = px - mouse.x;
          const dy = py - mouse.y;
          const d = Math.sqrt(dx * dx + dy * dy);
          if (d < 150) e += (1 - d / 150) * 0.9;
          e = Math.min(e, 1);

          ctx.fillStyle = "rgba(255,255,255,0.05)";
          ctx.fillRect(px, py, 2, 2);

          if (e > 0.12) {
            const s = 2 + e * 9;
            ctx.fillStyle = `rgba(${ACCENT}, ${e * 0.85})`;
            ctx.fillRect(px - s / 2 + 1, py - s / 2 + 1, s, s);
          }
        }
      }
      raf = requestAnimationFrame(frame);
    };

    const onPointerMove = (ev: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      mouse.x = ev.clientX - rect.left;
      mouse.y = ev.clientY - rect.top;
    };
    const onPointerLeave = () => {
      mouse.x = -9999;
      mouse.y = -9999;
    };

    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(parent);

    if (!reduceMotion) {
      interactionTarget.addEventListener("pointermove", onPointerMove);
      interactionTarget.addEventListener("pointerleave", onPointerLeave);
      raf = requestAnimationFrame(frame);
    }

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      interactionTarget.removeEventListener("pointermove", onPointerMove);
      interactionTarget.removeEventListener("pointerleave", onPointerLeave);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="absolute inset-0 h-full w-full"
    />
  );
}
