"use client";

import { useEffect, useRef, useState } from "react";
import { Mark } from "./Logo";

// Moldura do site: o conteúdo roda dentro de uma "tela" com cantos arredondados
export function Frame() {
  return (
    <>
      <div className="frame-cap" aria-hidden />
      <div className="frame" aria-hidden />
    </>
  );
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
// Sobre algo clicável pequeno, uma moldura de seleção "encaixa" no elemento, com âncoras nos cantos
// e uma etiqueta do que o clique faz (estilo a dica de link do VS Code).
// Em blocos grandes, o cursor vira um quadrado azul. Ao clicar e segurar, encolhe e solta um pulso.
const SNAP_SEL =
  "a, button, [role=slider], .sel-a, .ld-anchor, [data-snap]";

function snapLabel(el: HTMLElement) {
  if (el.dataset.snap) return el.dataset.snap;
  if (el.matches("[role=slider]")) return "↔ arraste";
  if (el.matches(".sel-a")) return "↘ redimensionar";
  if (el.tagName === "A") {
    const href = el.getAttribute("href") || "";
    if (href.startsWith("mailto:")) return "e-mail ↗";
    if (href.includes("wa.me")) return "whatsapp ↗";
    if (href.startsWith("#") || href.startsWith("/")) return "ir →";
    return "abrir ↗";
  }
  return "executar ↵";
}

export function Cursor() {
  const el = useRef<HTMLDivElement>(null);
  const snap = useRef<HTMLDivElement>(null);
  const tag = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    if (!matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    document.documentElement.classList.add("has-cursor");
    const c = el.current!;
    const sn = snap.current!;
    let x = -100,
      y = -100,
      cx = x,
      cy = y,
      raf = 0,
      shown = false;
    let target: HTMLElement | null = null;
    const box = { x: 0, y: 0, w: 0, h: 0, o: 0 };

    const move = (e: PointerEvent) => {
      x = e.clientX;
      y = e.clientY;
      if (!shown) {
        cx = x;
        cy = y;
        box.x = x;
        box.y = y;
        shown = true;
      }
      c.classList.remove("is-hidden");
      const t = e.target as HTMLElement;
      const hit = t.closest<HTMLElement>(SNAP_SEL);
      let next: HTMLElement | null = null;
      let big = false;
      if (hit && !hit.closest(".cp, .ld-skip")) {
        const r = hit.getBoundingClientRect();
        // só "encaixa" em coisas pequenas; blocos grandes ganham o quadrado azul
        if (r.width < 520 && r.height < 120) next = hit;
        else big = true;
      }
      if (next !== target) {
        target = next;
        if (target && tag.current) tag.current.textContent = snapLabel(target);
      }
      c.classList.toggle("is-snap", !!target);
      c.classList.toggle("is-link", big);
      c.classList.toggle("is-text", !!t.closest("input, textarea"));
    };
    const down = () => {
      c.classList.add("is-down");
      sn.classList.add("is-down");
      const ping = document.createElement("span");
      ping.className = "cur-ping";
      c.appendChild(ping);
      window.setTimeout(() => ping.remove(), 600);
    };
    const up = () => {
      c.classList.remove("is-down");
      sn.classList.remove("is-down");
    };
    const leave = () => {
      c.classList.add("is-hidden");
      target = null;
    };
    let inset = 12;
    const readInset = () => {
      inset = parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--inset")) || 12;
    };
    readInset();
    addEventListener("resize", readInset);
    const loop = () => {
      cx += (x - cx) * 0.4;
      cy += (y - cy) * 0.4;
      c.style.transform = `translate3d(${cx}px, ${cy}px, 0)`;
      // a moldura persegue o elemento (ou recolhe no cursor quando não há alvo)
      let tx = cx,
        ty = cy,
        tw = 0,
        th = 0,
        to = 0;
      if (target && target.isConnected) {
        // [data-snap-box] deixa a moldura abraçar a forma inteira (ex.: a aba do CTA com a quina)
        const r = (target.closest<HTMLElement>("[data-snap-box]") ?? target).getBoundingClientRect();
        const pad = 6;
        // nunca passa da moldura do site: encosta por dentro quando o alvo está na borda
        const minX = inset + 1,
          minY = inset + 1,
          maxX = innerWidth - inset - 1,
          maxY = innerHeight - inset - 1;
        const x0 = Math.max(minX, r.left - pad),
          y0 = Math.max(minY, r.top - pad),
          x1 = Math.min(maxX, r.right + pad),
          y1 = Math.min(maxY, r.bottom + pad);
        tx = x0;
        ty = y0;
        tw = Math.max(0, x1 - x0);
        th = Math.max(0, y1 - y0);
        to = 1;
      } else if (target) {
        target = null;
      }
      const k = 0.28;
      box.x += (tx - box.x) * k;
      box.y += (ty - box.y) * k;
      box.w += (tw - box.w) * k;
      box.h += (th - box.h) * k;
      box.o += (to - box.o) * 0.25;
      sn.style.transform = `translate3d(${box.x}px, ${box.y}px, 0)`;
      sn.style.width = `${box.w}px`;
      sn.style.height = `${box.h}px`;
      sn.style.opacity = box.o.toFixed(3);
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
      removeEventListener("resize", readInset);
      removeEventListener("pointerdown", down);
      removeEventListener("pointerup", up);
      document.documentElement.removeEventListener("pointerleave", leave);
      document.documentElement.classList.remove("has-cursor");
    };
  }, []);

  return (
    <>
      <div ref={snap} className="snap" aria-hidden>
        <i className="snap-a snap-a--tl" />
        <i className="snap-a snap-a--tr" />
        <i className="snap-a snap-a--bl" />
        <i className="snap-a snap-a--br" />
        <span ref={tag} className="snap-tag mono" />
      </div>
      <div ref={el} className="cur is-hidden" aria-hidden>
        <span className="cur-sq" />
      </div>
    </>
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
