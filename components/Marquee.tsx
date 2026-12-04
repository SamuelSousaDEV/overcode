"use client";

import { useEffect, useRef } from "react";
import { fakeHash, memberById, projects } from "@/lib/data";

// Fileira de projetos correndo sozinha: o mouse em cima segura, arrastar acelera, clique abre.
export default function Marquee() {
  const track = useRef<HTMLDivElement>(null);
  const wrap = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const t = track.current!;
    const w = wrap.current!;
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let x = 0,
      speed = reduce ? 0 : 0.6,
      target = speed,
      raf = 0,
      drag: { x: number; last: number; v: number } | null = null,
      moved = 0;

    const half = () => t.scrollWidth / 2;
    const loop = () => {
      if (!drag) {
        speed += (target - speed) * 0.08;
        x -= speed;
      }
      const h = half();
      if (x <= -h) x += h;
      if (x > 0) x -= h;
      t.style.transform = `translate3d(${x}px,0,0)`;
      raf = requestAnimationFrame(loop);
    };
    loop();

    const enter = (e: PointerEvent) => e.pointerType === "mouse" && (target = 0);
    const leave = () => (target = reduce ? 0 : 0.6);
    const down = (e: PointerEvent) => {
      drag = { x: e.clientX, last: e.clientX, v: 0 };
      moved = 0;
    };
    const move = (e: PointerEvent) => {
      if (!drag) return;
      const dx = e.clientX - drag.last;
      drag.last = e.clientX;
      drag.v = dx;
      moved += Math.abs(dx);
      x += dx;
    };
    const up = () => {
      if (!drag) return;
      speed = -drag.v * 0.9; // solta com inércia
      drag = null;
    };
    const click = (e: MouseEvent) => {
      if (moved > 6) {
        e.preventDefault();
        e.stopPropagation();
      }
    };
    w.addEventListener("pointerenter", enter);
    w.addEventListener("pointerleave", leave);
    w.addEventListener("pointerdown", down);
    addEventListener("pointermove", move, { passive: true });
    addEventListener("pointerup", up);
    w.addEventListener("click", click, true);
    return () => {
      cancelAnimationFrame(raf);
      w.removeEventListener("pointerenter", enter);
      w.removeEventListener("pointerleave", leave);
      w.removeEventListener("pointerdown", down);
      removeEventListener("pointermove", move);
      removeEventListener("pointerup", up);
      w.removeEventListener("click", click, true);
    };
  }, []);

  const items = [...projects, ...projects];

  return (
    <div ref={wrap} className="mq" aria-label="Projetos em destaque">
      <div ref={track} className="mq-track">
        {items.map((p, i) => (
          <a
            key={`${p.slug}-${i}`}
            href={p.href}
            target="_blank"
            rel="noreferrer"
            className="mq-card"
            draggable={false}
            tabIndex={i >= projects.length ? -1 : 0}
            aria-hidden={i >= projects.length}
          >
            <div className="mq-media">
              {p.image ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={p.image} alt="" draggable={false} loading="lazy" />
              ) : (
                <div className="mq-code mono">
                  <p>
                    <span className="accent-ink">$</span> git show {fakeHash(p.slug)}
                  </p>
                  <p className="muted">@{memberById(p.author).handle}</p>
                  <p className="mq-code-name">{p.name}</p>
                  <p className="muted">{p.stack.join(" · ")}</p>
                </div>
              )}
              <span className="mq-open mono">abrir ↗</span>
            </div>
            <div className="mq-cap">
              <span className="mono mq-n">{String((i % projects.length) + 1).padStart(2, "0")}</span>
              <span className="mq-name display">{p.name}</span>
              <span className="mono mq-kind">{p.kind}</span>
            </div>
          </a>
        ))}
      </div>
      <p className="mq-hint mono">
        <span className="only-mouse">passe o mouse pra segurar · arraste pra correr · clique pra abrir</span>
        <span className="only-touch">arraste pro lado · toque pra abrir</span>
      </p>
    </div>
  );
}
