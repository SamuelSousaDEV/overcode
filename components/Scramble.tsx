"use client";

import { useEffect, useRef } from "react";

const CHARS = "<>/{}[]=+*#01_";

// Texto que embaralha e "resolve" letra por letra.
// Cada letra final continua no lugar (invisível enquanto embaralha) e o caractere aleatório
// é desenhado por cima dela, então o texto nunca muda de largura: nada empurra a página.
// trigger="hover": ao passar o mouse no elemento pai. trigger="view": ao entrar na tela.
export default function Scramble({
  text,
  trigger = "hover",
  duration = 520,
  className,
}: {
  text: string;
  trigger?: "hover" | "view";
  duration?: number;
  className?: string;
}) {
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const cells = Array.from(el.querySelectorAll<HTMLSpanElement>(".sc-c"));
    let raf = 0;
    let running = false;

    const run = () => {
      if (running) return;
      running = true;
      cancelAnimationFrame(raf);
      const start = performance.now();
      let last = 0;
      const tick = (now: number) => {
        const p = Math.min(1, (now - start) / duration);
        const solved = Math.floor(p * cells.length);
        // troca os caracteres a cada ~45 ms (mais legível que a cada quadro)
        const swap = now - last > 45;
        if (swap) last = now;
        cells.forEach((c, i) => {
          if (i < solved) {
            c.classList.remove("is-scr");
          } else {
            c.classList.add("is-scr");
            if (swap) c.dataset.s = CHARS[(Math.random() * CHARS.length) | 0];
          }
        });
        if (p < 1) raf = requestAnimationFrame(tick);
        else running = false;
      };
      raf = requestAnimationFrame(tick);
    };

    if (trigger === "hover") {
      const host = el.parentElement;
      host?.addEventListener("pointerenter", run);
      return () => {
        host?.removeEventListener("pointerenter", run);
        cancelAnimationFrame(raf);
      };
    }
    const io = new IntersectionObserver(
      (es) =>
        es.forEach((e) => {
          if (e.isIntersecting) run();
        }),
      { threshold: 0.6 }
    );
    io.observe(el);
    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
    };
  }, [text, trigger, duration]);

  return (
    <span ref={ref} className={`sc ${className ?? ""}`}>
      {text.split("").map((c, i) =>
        c === " " ? (
          " "
        ) : (
          <span key={i} className="sc-c">
            {c}
          </span>
        )
      )}
    </span>
  );
}
