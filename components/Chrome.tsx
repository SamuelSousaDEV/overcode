"use client";

import { useEffect, useRef, useState } from "react";
import { Mark } from "./Logo";

// Moldura do site: o conteúdo roda dentro de uma "tela" com cantos arredondados
export function Frame() {
  return <div className="frame" aria-hidden />;
}

// Trilho de scroll na borda direita: mostra o progresso e dá pra arrastar
export function ScrollRail() {
  const thumb = useRef<HTMLSpanElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const dragging = useRef(false);

  useEffect(() => {
    const update = () => {
      const max = document.documentElement.scrollHeight - innerHeight;
      const p = Math.min(1, Math.max(0, scrollY / Math.max(1, max)));
      if (thumb.current && track.current) {
        const room = track.current.clientHeight - thumb.current.offsetHeight - 16;
        thumb.current.style.transform = `translateY(${8 + p * room}px)`;
      }
    };
    update();
    addEventListener("scroll", update, { passive: true });
    addEventListener("resize", update);
    return () => {
      removeEventListener("scroll", update);
      removeEventListener("resize", update);
    };
  }, []);

  const toScroll = (clientY: number, smooth: boolean) => {
    const r = track.current!.getBoundingClientRect();
    const p = Math.min(1, Math.max(0, (clientY - r.top) / r.height));
    const y = p * (document.documentElement.scrollHeight - innerHeight);
    if (window.__lenis) window.__lenis.scrollTo(y, { immediate: !smooth });
    else scrollTo({ top: y, behavior: smooth ? "smooth" : "auto" });
  };

  return (
    <div
      ref={track}
      className="rail"
      aria-hidden
      onPointerDown={(e) => {
        dragging.current = true;
        (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
        toScroll(e.clientY, true);
      }}
      onPointerMove={(e) => dragging.current && toScroll(e.clientY, false)}
      onPointerUp={() => (dragging.current = false)}
      onPointerCancel={() => (dragging.current = false)}
    >
      <span ref={thumb} className="rail-thumb" />
    </div>
  );
}

// Cursor em mira, com a posição em linha/coluna (só em mouse)
export function Cursor() {
  const el = useRef<HTMLDivElement>(null);
  const tag = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    if (!matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    document.documentElement.classList.add("has-cursor");
    let x = -100,
      y = -100,
      cx = x,
      cy = y,
      raf = 0;
    const move = (e: PointerEvent) => {
      x = e.clientX;
      y = e.clientY;
      const t = e.target as HTMLElement;
      const hot = !!t.closest("a, button, [role=slider], .pj-link, .cl-opt, .rail, .ld-anchor");
      el.current?.classList.toggle("is-hot", hot);
      if (tag.current)
        tag.current.textContent = `Ln ${String(Math.round(y + scrollY)).padStart(4, "0")} · Col ${String(Math.round(x)).padStart(4, "0")}`;
    };
    const down = () => el.current?.classList.add("is-down");
    const up = () => el.current?.classList.remove("is-down");
    const leave = () => el.current?.classList.add("is-gone");
    const enter = () => el.current?.classList.remove("is-gone");
    const loop = () => {
      cx += (x - cx) * 0.35;
      cy += (y - cy) * 0.35;
      if (el.current) el.current.style.transform = `translate3d(${cx}px, ${cy}px, 0)`;
      raf = requestAnimationFrame(loop);
    };
    loop();
    addEventListener("pointermove", move, { passive: true });
    addEventListener("pointerdown", down);
    addEventListener("pointerup", up);
    document.addEventListener("pointerleave", leave);
    document.addEventListener("pointerenter", enter);
    return () => {
      cancelAnimationFrame(raf);
      removeEventListener("pointermove", move);
      removeEventListener("pointerdown", down);
      removeEventListener("pointerup", up);
      document.removeEventListener("pointerleave", leave);
      document.removeEventListener("pointerenter", enter);
      document.documentElement.classList.remove("has-cursor");
    };
  }, []);

  return (
    <div ref={el} className="cur" aria-hidden>
      <span className="cur-box">
        <i />
        <i />
        <i />
        <i />
      </span>
      <span className="cur-x" />
      <span ref={tag} className="cur-tag mono" />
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
