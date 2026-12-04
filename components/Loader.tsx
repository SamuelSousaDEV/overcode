"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { WORD } from "@/lib/wordmark";

declare global {
  interface Window {
    __ocReady?: boolean;
  }
}

export function markReady() {
  if (window.__ocReady) return;
  window.__ocReady = true;
  document.documentElement.classList.add("oc-in");
  window.dispatchEvent(new Event("overcode:ready"));
}

const AUTO_MS = 3000;
const INSET = () => (window.innerWidth < 700 ? 6 : 12);
const TOP = () => (window.innerWidth < 700 ? 24 : 12);

// Abertura: a palavra "overcode" aparece como vetor (pontos e alças),
// ganha uma moldura de seleção e você arrasta a âncora pra "dar o deploy".
export default function Loader() {
  const [phase, setPhase] = useState<"draw" | "frame" | "open" | "done">("draw");
  const [count, setCount] = useState(0);
  const [left, setLeft] = useState(3);
  const frame = useRef<HTMLDivElement>(null);
  const word = useRef<HTMLDivElement>(null);
  const root = useRef<HTMLDivElement>(null);
  const opened = useRef(false);
  const autoT = useRef<number | undefined>(undefined);

  // geometria base da moldura (em volta da palavra)
  const base = () => {
    const r = word.current!.getBoundingClientRect();
    const pad = window.innerWidth < 700 ? 14 : 26;
    return { x: r.left - pad, y: r.top - pad, w: r.width + pad * 2, h: r.height + pad * 2 };
  };

  const open = () => {
    if (opened.current) return;
    opened.current = true;
    window.clearInterval(autoT.current);
    sessionStorage.setItem("oc-booted", "1");
    setPhase("open");
    const i = INSET();
    const el = frame.current!;
    const tl = gsap.timeline({
      onComplete: () => {
        document.documentElement.classList.remove("is-loading");
        markReady();
        gsap.to(root.current, {
          opacity: 0,
          duration: 0.35,
          delay: 0.05,
          onComplete: () => setPhase("done"),
        });
      },
    });
    tl.to(".ld-pt, .ld-handle", {
      opacity: 0,
      x: () => gsap.utils.random(-60, 60),
      y: () => gsap.utils.random(-40, 40),
      duration: 0.5,
      stagger: { amount: 0.25, from: "random" },
      ease: "power2.in",
    })
      .to(".ld-word path", { opacity: 0, duration: 0.3 }, 0.1)
      .to(".ld-ui", { opacity: 0, duration: 0.25 }, 0)
      .to(el, { backgroundColor: "#0a0b16", duration: 0.3 }, 0.15)
      .to(
        el,
        {
          left: i,
          top: TOP(),
          width: window.innerWidth - i * 2,
          height: window.innerHeight - i - TOP(),
          borderRadius: window.innerWidth < 700 ? 14 : 18,
          duration: 0.85,
          ease: "expo.inOut",
        },
        0.3
      );
  };

  useEffect(() => {
    const booted = sessionStorage.getItem("oc-booted") === "1";
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (booted || reduce) {
      setPhase("done");
      markReady();
      return;
    }
    document.documentElement.classList.add("is-loading");
    // abertura sempre começa do topo da página
    window.scrollTo(0, 0);
    window.__lenis?.scrollTo(0, { immediate: true });

    const c = { v: 0 };
    const t = gsap.to(c, {
      v: 100,
      duration: 1.5,
      ease: "power2.inOut",
      onUpdate: () => setCount(Math.round(c.v)),
      onComplete: () => {
        const b = base();
        gsap.set(frame.current, { left: b.x, top: b.y, width: b.w, height: b.h });
        setPhase("frame");
        let s = 3;
        autoT.current = window.setInterval(() => {
          s -= 1;
          setLeft(s);
          if (s <= 0) open();
        }, AUTO_MS / 3);
      },
    });

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Enter" || e.key === "Escape") open();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      t.kill();
      window.clearInterval(autoT.current);
      window.removeEventListener("keydown", onKey);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Arrastar a âncora
  const drag = useRef<{ x: number; y: number; w: number; h: number } | null>(null);
  const onDown = (e: React.PointerEvent) => {
    if (opened.current) return;
    window.clearInterval(autoT.current);
    (e.target as HTMLElement).setPointerCapture(e.pointerId);
    const el = frame.current!;
    drag.current = { x: e.clientX, y: e.clientY, w: el.offsetWidth, h: el.offsetHeight };
  };
  const onMove = (e: React.PointerEvent) => {
    if (!drag.current) return;
    const d = drag.current;
    const w = Math.max(d.w * 0.85, d.w + (e.clientX - d.x));
    const h = Math.max(d.h * 0.85, d.h + (e.clientY - d.y));
    gsap.set(frame.current, { width: w, height: h });
    if (w * h > d.w * d.h * 2.2) {
      drag.current = null;
      open();
    }
  };
  const onUp = () => {
    if (!drag.current) return;
    drag.current = null;
    const b = base();
    gsap.to(frame.current, { width: b.w, height: b.h, duration: 0.6, ease: "elastic.out(1, 0.6)" });
    autoT.current = window.setInterval(() => {
      setLeft((s) => {
        if (s <= 1) {
          open();
          return 0;
        }
        return s - 1;
      });
    }, AUTO_MS / 3);
  };

  if (phase === "done") return null;

  return (
    <div ref={root} className={`ld ld--${phase}`} role="status" aria-label="Abrindo o site da Overcode">
      <div className="ld-top mono ld-ui">
        <span>overcode-ten.vercel.app</span>
        <span>compilando {String(count).padStart(3, "0")}</span>
      </div>

      <div ref={word} className="ld-word" aria-hidden>
        <svg viewBox={WORD.viewBox} preserveAspectRatio="xMidYMid meet">
          <path d={WORD.d} pathLength={1} />
          {WORD.handles.map(([x1, y1, x2, y2], i) => (
            <g key={`h${i}`} className="ld-handle" style={{ animationDelay: `${600 + i * 4}ms` }}>
              <line x1={x1} y1={y1} x2={x2} y2={y2} />
              <circle cx={x2} cy={y2} r={9} />
            </g>
          ))}
          {WORD.points.map(([x, y], i) => (
            <rect
              key={`p${i}`}
              className="ld-pt"
              x={x - 9}
              y={y - 9}
              width={18}
              height={18}
              style={{ animationDelay: `${i * 5}ms` }}
            />
          ))}
        </svg>
      </div>

      <div ref={frame} className="ld-frame">
        <i className="ld-c ld-c--tl" />
        <i className="ld-c ld-c--tr" />
        <i className="ld-c ld-c--bl" />
        <span className="ld-dims mono ld-ui">main.deploy</span>
        <button
          className="ld-anchor"
          aria-label="Arraste para abrir o site"
          onPointerDown={onDown}
          onPointerMove={onMove}
          onPointerUp={onUp}
          onPointerCancel={onUp}
          onClick={(e) => {
            if (e.detail === 0) open(); // teclado
          }}
        >
          <span className="ld-anchor-hint" aria-hidden>
            ↘
          </span>
        </button>
      </div>

      <div className="ld-hint mono ld-ui">
        <p>
          arraste a âncora <b>branca</b> pra dar o deploy
        </p>
        <span className="ld-bar">
          <i style={{ transform: `scaleX(${phase === "frame" ? (3 - left) / 3 : 0})` }} />
        </span>
        <p className="muted">ou aguarde: deploy automático em {left} s</p>
      </div>

      <button className="ld-skip mono ld-ui" onClick={open}>
        pular ↵
      </button>
    </div>
  );
}
