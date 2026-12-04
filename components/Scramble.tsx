"use client";

import { useEffect, useRef } from "react";

const CHARS = "<>/{}[]=+*#01_";

// Texto que embaralha e "resolve" letra por letra.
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
    let raf = 0;
    const run = () => {
      cancelAnimationFrame(raf);
      const start = performance.now();
      const tick = (now: number) => {
        const p = Math.min(1, (now - start) / duration);
        const solved = Math.floor(p * text.length);
        let out = "";
        for (let i = 0; i < text.length; i++) {
          const c = text[i];
          out += i < solved || c === " " ? c : CHARS[(Math.random() * CHARS.length) | 0];
        }
        el.textContent = out;
        if (p < 1) raf = requestAnimationFrame(tick);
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
      (es) => es.forEach((e) => e.isIntersecting && run()),
      { threshold: 0.6 }
    );
    io.observe(el);
    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
    };
  }, [text, trigger, duration]);

  return (
    <span ref={ref} className={className} aria-label={text}>
      {text}
    </span>
  );
}
