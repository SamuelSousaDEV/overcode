"use client";

import { useEffect, useRef, useState } from "react";
import { Mark } from "./Logo";

// Moldura do site: o conteúdo roda dentro de uma "tela" com cantos arredondados
export function Frame() {
  return <div className="frame" aria-hidden />;
}

// Trilho de scroll (igual ao do Outframe): aba presa na borda direita da moldura,
// com cantos côncavos, trilho escuro e um polegar branco. Aparece depois que você começa a rolar.
export function ScrollRail() {
  const root = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const thumb = useRef<HTMLDivElement>(null);
  const dragging = useRef<{ y: number; start: number } | null>(null);

  useEffect(() => {
    const update = () => {
      const max = document.documentElement.scrollHeight - innerHeight;
      const p = Math.min(1, Math.max(0, scrollY / Math.max(1, max)));
      const t = track.current,
        th = thumb.current,
        r = root.current;
      if (!t || !th || !r) return;
      const room = t.clientHeight - th.offsetHeight;
      th.style.translate = `0 ${(p * room).toFixed(2)}px`;
      r.classList.toggle("is-on", scrollY > 80);
      // sobre a seção azul, o trilho fica escuro pra não sumir
      const stats = document.querySelector(".stats");
      let onAccent = false;
      if (stats) {
        const b = stats.getBoundingClientRect();
        onAccent = b.top < innerHeight / 2 && b.bottom > innerHeight / 2;
      }
      r.classList.toggle("on-accent", onAccent);
    };
    update();
    addEventListener("scroll", update, { passive: true });
    addEventListener("resize", update);
    return () => {
      removeEventListener("scroll", update);
      removeEventListener("resize", update);
    };
  }, []);

  const maxScroll = () => document.documentElement.scrollHeight - innerHeight;
  const go = (y: number, immediate: boolean) => {
    const v = Math.min(maxScroll(), Math.max(0, y));
    if (window.__lenis) window.__lenis.scrollTo(v, { immediate });
    else scrollTo({ top: v, behavior: immediate ? "auto" : "smooth" });
  };

  return (
    <div
      ref={root}
      className="rail"
      aria-hidden
      onPointerDown={(e) => {
        const t = track.current!.getBoundingClientRect();
        const th = thumb.current!.getBoundingClientRect();
        (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
        if (e.clientY >= th.top && e.clientY <= th.bottom) {
          // arrastar o polegar
          dragging.current = { y: e.clientY, start: scrollY };
        } else {
          // clicar no trilho pula pra aquela altura
          const p = (e.clientY - t.top - th.height / 2) / (t.height - th.height);
          go(p * maxScroll(), false);
          dragging.current = { y: e.clientY, start: p * maxScroll() };
        }
      }}
      onPointerMove={(e) => {
        const d = dragging.current;
        if (!d) return;
        const t = track.current!.clientHeight - thumb.current!.offsetHeight;
        go(d.start + ((e.clientY - d.y) / t) * maxScroll(), true);
      }}
      onPointerUp={() => (dragging.current = null)}
      onPointerCancel={() => (dragging.current = null)}
    >
      <div className="rail-tab">
        <svg className="rail-corner rail-corner--top" viewBox="0 0 10 10">
          <path d="M10,10 L10,0 A10,10 0 0,1 0,10 Z" />
        </svg>
        <div className="rail-body">
          <div ref={track} className="rail-track">
            <div ref={thumb} className="rail-thumb" />
          </div>
        </div>
        <svg className="rail-corner rail-corner--bottom" viewBox="0 0 10 10">
          <path d="M10,0 L10,10 A10,10 0 0,0 0,0 Z" />
        </svg>
      </div>
    </div>
  );
}

// Cursor igual ao do portfólio (tema blueprint): quadradinho com mira.
// Em links e botões vira um quadrado maior na cor de destaque; ao clicar e segurar, encolhe e dispara um pulso.
export function Cursor() {
  const el = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    document.documentElement.classList.add("has-cursor");
    const c = el.current!;
    let x = -100,
      y = -100,
      cx = x,
      cy = y,
      raf = 0,
      shown = false;
    const move = (e: PointerEvent) => {
      x = e.clientX;
      y = e.clientY;
      if (!shown) {
        cx = x;
        cy = y;
        shown = true;
      }
      c.classList.remove("is-hidden");
      const t = e.target as HTMLElement;
      c.classList.toggle(
        "is-link",
        !!t.closest("a, button, [role=slider], .pj-link, .cl-opt, .rail, .ld-anchor, .mq-card, label, select")
      );
      c.classList.toggle("is-text", !!t.closest("input, textarea"));
    };
    const down = () => {
      c.classList.add("is-down");
      const ping = document.createElement("span");
      ping.className = "cur-ping";
      c.appendChild(ping);
      window.setTimeout(() => ping.remove(), 600);
    };
    const up = () => c.classList.remove("is-down");
    const leave = () => c.classList.add("is-hidden");
    const loop = () => {
      cx += (x - cx) * 0.4;
      cy += (y - cy) * 0.4;
      c.style.transform = `translate3d(${cx}px, ${cy}px, 0)`;
      raf = requestAnimationFrame(loop);
    };
    loop();
    addEventListener("pointermove", move, { passive: true });
    addEventListener("pointerdown", down);
    addEventListener("pointerup", up);
    document.documentElement.addEventListener("pointerleave", leave);
    return () => {
      cancelAnimationFrame(raf);
      removeEventListener("pointermove", move);
      removeEventListener("pointerdown", down);
      removeEventListener("pointerup", up);
      document.documentElement.removeEventListener("pointerleave", leave);
      document.documentElement.classList.remove("has-cursor");
    };
  }, []);

  return (
    <div ref={el} className="cur is-hidden" aria-hidden>
      <span className="cur-sq" />
    </div>
  );
}

// Protetor de tela: depois de 60 s parado, o logo quica pela tela
export function Screensaver() {
  const [on, setOn] = useState(false);
  const box = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let idle = 0;
    const reset = () => {
      idle = 0;
      setOn(false);
    };
    const id = window.setInterval(() => {
      idle += 1;
      if (idle >= 60 && !document.querySelector(".cp, .ld")) setOn(true);
    }, 1000);
    const force = () => {
      idle = 0;
      window.setTimeout(() => setOn(true), 50);
    };
    const evs = ["pointermove", "keydown", "wheel", "touchstart", "scroll"];
    evs.forEach((e) => addEventListener(e, reset, { passive: true }));
    addEventListener("overcode:screensaver", force);
    return () => {
      clearInterval(id);
      evs.forEach((e) => removeEventListener(e, reset));
      removeEventListener("overcode:screensaver", force);
    };
  }, []);

  useEffect(() => {
    if (!on) return;
    let x = 80,
      y = 80,
      vx = 2.2,
      vy = 1.7,
      raf = 0;
    const loop = () => {
      const b = box.current;
      if (b) {
        const w = b.offsetWidth,
          h = b.offsetHeight;
        x += vx;
        y += vy;
        if (x <= 0 || x + w >= innerWidth) {
          vx *= -1;
          b.classList.toggle("alt");
        }
        if (y <= 0 || y + h >= innerHeight) {
          vy *= -1;
          b.classList.toggle("alt");
        }
        b.style.transform = `translate(${x}px, ${y}px)`;
      }
      raf = requestAnimationFrame(loop);
    };
    loop();
    return () => cancelAnimationFrame(raf);
  }, [on]);

  if (!on) return null;
  return (
    <div className="ss" onPointerDown={() => setOn(false)}>
      <div ref={box} className="ss-box">
        <Mark size={72} />
        <span className="mono">overcode · sleep()</span>
      </div>
      <p className="ss-hint mono">mexa o mouse ou aperte qualquer tecla pra voltar</p>
    </div>
  );
}
