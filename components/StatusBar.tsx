"use client";

import { useEffect, useRef, useState } from "react";
import { sections } from "@/lib/data";
import { useActiveSection } from "@/lib/useActiveSection";

function useClock() {
  const [t, setT] = useState("--:--:--");
  useEffect(() => {
    const fmt = new Intl.DateTimeFormat("pt-BR", {
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      timeZone: "America/Fortaleza",
    });
    const tick = () => setT(fmt.format(new Date()));
    tick();
    const id = window.setInterval(tick, 1000);
    return () => clearInterval(id);
  }, []);
  return t;
}

export default function StatusBar() {
  const active = useActiveSection();
  const file = sections.find((s) => s.id === active)?.file ?? "inicio.tsx";
  const clock = useClock();
  const lnRef = useRef<HTMLSpanElement>(null);
  const pctRef = useRef<HTMLSpanElement>(null);
  const [inspect, setInspect] = useState(false);

  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      if (!lnRef.current) return;
      const ln = String(Math.round(e.clientY + window.scrollY)).padStart(4, "0");
      const col = String(Math.round(e.clientX)).padStart(4, "0");
      lnRef.current.textContent = `Ln ${ln}, Col ${col}`;
    };
    const onScroll = () => {
      if (!pctRef.current) return;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      pctRef.current.textContent = `${String(Math.round((window.scrollY / Math.max(1, max)) * 100)).padStart(3, "0")}%`;
    };
    const onInspect = (e: Event) => setInspect((e as CustomEvent<boolean>).detail);
    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("overcode:inspect-state", onInspect);
    onScroll();
    return () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("overcode:inspect-state", onInspect);
    };
  }, []);

  return (
    <footer className="statusbar mono" aria-label="Barra de status">
      <div className="sb-left">
        <span className="sb-item">⎇ main</span>
        <span className="sb-item">✓ build ok</span>
        <span className="sb-item sb-hide-sm">⊘ 0 &nbsp;⚠ 0</span>
        <button
          className={`sb-btn ${inspect ? "is-on" : ""}`}
          onClick={() => window.dispatchEvent(new Event("overcode:inspect-toggle"))}
          title="Inspecionar elementos (tecla I)"
        >
          ⌖ inspecionar <kbd>I</kbd>
        </button>
        <button
          className="sb-btn"
          onClick={() => window.dispatchEvent(new Event("overcode:palette"))}
          title="Paleta de comandos (Ctrl/⌘ K)"
        >
          ⌘K comandos
        </button>
      </div>
      <div className="sb-center sb-hide-sm">src/{file}</div>
      <div className="sb-right">
        <span ref={lnRef} className="sb-item sb-hide-sm">
          Ln 0000, Col 0000
        </span>
        <span ref={pctRef} className="sb-item">
          000%
        </span>
        <span className="sb-item sb-hide-sm">TSX</span>
        <span className="sb-item">PHB {clock}</span>
      </div>
    </footer>
  );
}
