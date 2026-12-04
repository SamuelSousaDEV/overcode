"use client";

import { useEffect, useRef } from "react";

const GLYPHS = "01<>/{}=;*+".split("");

// O símbolo da Overcode desenhado com caracteres de código; perto do cursor eles se agitam.
export default function AsciiMark() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const cv = ref.current!;
    const ctx = cv.getContext("2d")!;
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let W = 0,
      H = 0,
      cells: { x: number; y: number; ch: string; t: number }[] = [],
      raf = 0,
      mx = -999,
      my = -999,
      visible = false;
    const step = 13;

    const build = () => {
      const dpr = Math.min(2, devicePixelRatio || 1);
      W = cv.clientWidth;
      H = cv.clientHeight;
      cv.width = W * dpr;
      cv.height = H * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      // desenha o símbolo num canvas fora da tela e usa como máscara
      const m = document.createElement("canvas");
      m.width = W;
      m.height = H;
      const mc = m.getContext("2d")!;
      const s = Math.min(W / 340, H / 240) * 0.92;
      mc.translate((W - 340 * s) / 2, (H - 240 * s) / 2);
      mc.scale(s, s);
      mc.lineWidth = 52;
      mc.lineJoin = "round";
      mc.strokeStyle = "#fff";
      mc.beginPath();
      mc.moveTo(158, 34);
      mc.lineTo(44, 120);
      mc.lineTo(158, 230);
      mc.moveTo(182, 206);
      mc.lineTo(296, 120);
      mc.lineTo(182, 10);
      mc.stroke();
      const data = mc.getImageData(0, 0, W, H).data;
      cells = [];
      for (let y = step / 2; y < H; y += step)
        for (let x = step / 2; x < W; x += step) {
          if (data[(((y | 0) * W + (x | 0)) << 2) + 3] > 128)
            cells.push({ x, y, ch: GLYPHS[(Math.random() * GLYPHS.length) | 0], t: Math.random() * 6 });
        }
    };

    const draw = (time: number) => {
      ctx.clearRect(0, 0, W, H);
      ctx.font = `600 ${step - 1}px "JetBrains Mono Variable", monospace`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      for (const c of cells) {
        const d = Math.hypot(c.x - mx, c.y - my);
        const near = Math.max(0, 1 - d / 110);
        if (!reduce && (near > 0.2 ? Math.random() < 0.25 : Math.random() < 0.004))
          c.ch = GLYPHS[(Math.random() * GLYPHS.length) | 0];
        const pulse = reduce ? 0 : (Math.sin(time / 900 + c.t) + 1) / 2;
        const a = 0.35 + pulse * 0.25 + near * 0.6;
        ctx.fillStyle = near > 0.15 ? `rgba(255,255,255,${a})` : `rgba(122,104,255,${a})`;
        const ox = near * (c.x - mx) * 0.12;
        const oy = near * (c.y - my) * 0.12;
        ctx.fillText(c.ch, c.x + ox, c.y + oy);
      }
      if (visible && !reduce) raf = requestAnimationFrame(draw);
    };

    const onMove = (e: PointerEvent) => {
      const r = cv.getBoundingClientRect();
      mx = e.clientX - r.left;
      my = e.clientY - r.top;
    };
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      cancelAnimationFrame(raf);
      if (visible) raf = requestAnimationFrame(draw);
    });
    build();
    draw(0);
    io.observe(cv);
    const ro = new ResizeObserver(() => {
      build();
      draw(performance.now());
    });
    ro.observe(cv);
    addEventListener("pointermove", onMove, { passive: true });
    document.fonts?.ready.then(() => draw(performance.now()));
    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      ro.disconnect();
      removeEventListener("pointermove", onMove);
    };
  }, []);

  return <canvas ref={ref} className="ascii" aria-hidden />;
}
