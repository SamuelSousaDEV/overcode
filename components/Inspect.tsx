"use client";

import { useEffect, useRef, useState } from "react";

// Modo "inspecionar", no estilo DevTools: destaca o elemento sob o mouse com tag, classe e tamanho.
export default function Inspect() {
  const [on, setOn] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const tip = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const toggle = () => setOn((v) => !v);
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement;
      if (t.closest("input, textarea, [contenteditable]") || e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.key.toLowerCase() === "i") toggle();
      if (e.key === "Escape") setOn(false);
    };
    window.addEventListener("overcode:inspect-toggle", toggle);
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("overcode:inspect-toggle", toggle);
      window.removeEventListener("keydown", onKey);
    };
  }, []);

  useEffect(() => {
    document.documentElement.classList.toggle("inspecting", on);
    window.dispatchEvent(new CustomEvent("overcode:inspect-state", { detail: on }));
    if (!on) return;

    let last: Element | null = null;
    const place = (el: Element) => {
      const r = el.getBoundingClientRect();
      const b = box.current!;
      const t = tip.current!;
      b.style.transform = `translate(${r.left}px, ${r.top}px)`;
      b.style.width = `${r.width}px`;
      b.style.height = `${r.height}px`;
      const tag = el.tagName.toLowerCase();
      const cls = typeof el.className === "string" ? el.className.trim().split(/\s+/)[0] : "";
      const id = el.id ? `#${el.id}` : "";
      t.innerHTML = `<b>${tag}${id}${cls ? "." + cls : ""}</b> <span>${Math.round(r.width)} × ${Math.round(r.height)}</span>`;
      const top = r.top > 30 ? r.top - 26 : r.bottom + 6;
      t.style.transform = `translate(${Math.max(6, Math.min(r.left, innerWidth - 260))}px, ${top}px)`;
    };
    const onMove = (e: PointerEvent) => {
      const el = document.elementFromPoint(e.clientX, e.clientY);
      if (!el || el.closest(".inspect-layer, .statusbar")) return;
      last = el;
      place(el);
    };
    const onScroll = () => last && place(last);
    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("scroll", onScroll);
    };
  }, [on]);

  if (!on) return null;
  return (
    <div className="inspect-layer" aria-hidden>
      <div ref={box} className="inspect-box" />
      <div ref={tip} className="inspect-tip mono" />
      <div className="inspect-badge mono">
        ⌖ inspecionando · <kbd>esc</kbd> sai
      </div>
    </div>
  );
}
