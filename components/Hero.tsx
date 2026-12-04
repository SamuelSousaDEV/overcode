"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { site } from "@/lib/data";
import { scrollToId } from "./SmoothScroll";

type Props = { size: number; weight: number; tracking: number; caret: boolean };
type NumKey = "size" | "weight" | "tracking";

const LIMITS: Record<NumKey, { min: number; max: number; step: number; px: number }> = {
  size: { min: 40, max: 150, step: 1, px: 0.35 },
  weight: { min: 300, max: 800, step: 10, px: 2.2 },
  tracking: { min: -8, max: 4, step: 1, px: 0.06 },
};

const START: Props = { size: 64, weight: 600, tracking: 0, caret: true };
const TARGET: Props = { size: 96, weight: 700, tracking: -4, caret: true };

function clamp(v: number, k: NumKey) {
  const { min, max, step } = LIMITS[k];
  return Math.min(max, Math.max(min, Math.round(v / step) * step));
}

function Scrub({
  k,
  value,
  onChange,
  onGrab,
}: {
  k: NumKey;
  value: number;
  onChange: (k: NumKey, v: number) => void;
  onGrab: () => void;
}) {
  const start = useRef<{ x: number; v: number } | null>(null);
  return (
    <span
      className="scrub"
      data-scrub={k}
      role="slider"
      tabIndex={0}
      aria-label={k}
      aria-valuenow={value}
      aria-valuemin={LIMITS[k].min}
      aria-valuemax={LIMITS[k].max}
      onPointerDown={(e) => {
        onGrab();
        (e.target as HTMLElement).setPointerCapture(e.pointerId);
        start.current = { x: e.clientX, v: value };
        document.documentElement.classList.add("is-scrubbing");
      }}
      onPointerMove={(e) => {
        if (!start.current) return;
        const dx = e.clientX - start.current.x;
        onChange(k, clamp(start.current.v + dx * LIMITS[k].px * (e.shiftKey ? 3 : 1), k));
      }}
      onPointerUp={() => {
        start.current = null;
        document.documentElement.classList.remove("is-scrubbing");
      }}
      onPointerCancel={() => {
        start.current = null;
        document.documentElement.classList.remove("is-scrubbing");
      }}
      onKeyDown={(e) => {
        const mult = e.shiftKey ? 10 : 1;
        if (e.key === "ArrowRight" || e.key === "ArrowUp") {
          e.preventDefault();
          onGrab();
          onChange(k, clamp(value + LIMITS[k].step * mult, k));
        }
        if (e.key === "ArrowLeft" || e.key === "ArrowDown") {
          e.preventDefault();
          onGrab();
          onChange(k, clamp(value - LIMITS[k].step * mult, k));
        }
      }}
    >
      {value}
    </span>
  );
}

export default function Hero() {
  const [p, setP] = useState<Props>(START);
  const [logs, setLogs] = useState<string[]>(["[dev] pronto em http://overcode.vercel.app"]);
  const [editing, setEditing] = useState(false);
  const [dims, setDims] = useState("");
  const [userTurn, setUserTurn] = useState(false);

  const root = useRef<HTMLElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const ghost = useRef<HTMLDivElement>(null);
  const tl = useRef<gsap.core.Timeline | null>(null);
  const logTimer = useRef<number | undefined>(undefined);
  const editTimer = useRef<number | undefined>(undefined);

  const pushLog = useCallback(() => {
    window.clearTimeout(logTimer.current);
    logTimer.current = window.setTimeout(() => {
      const ms = 8 + Math.round(Math.random() * 14);
      setLogs((l) => [...l.slice(-2), `[hmr] inicio.tsx atualizado · ${ms}ms`]);
    }, 140);
  }, []);

  const flashEdit = useCallback(() => {
    setEditing(true);
    window.clearTimeout(editTimer.current);
    editTimer.current = window.setTimeout(() => setEditing(false), 900);
  }, []);

  const change = useCallback(
    (k: NumKey, v: number) => {
      setP((prev) => (prev[k] === v ? prev : { ...prev, [k]: v }));
      flashEdit();
      pushLog();
    },
    [flashEdit, pushLog]
  );

  const grab = useCallback(() => {
    if (tl.current) {
      tl.current.kill();
      tl.current = null;
      gsap.to(ghost.current, { autoAlpha: 0, duration: 0.3 });
    }
    setUserTurn(true);
  }, []);

  // Dimensões do título (estilo DevTools)
  useEffect(() => {
    const el = titleRef.current;
    if (!el) return;
    const ro = new ResizeObserver(() => {
      const r = el.getBoundingClientRect();
      setDims(`${Math.round(r.width)} × ${Math.round(r.height)}`);
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // Intro: o cursor do George ajusta as props sozinho
  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) {
      setP(TARGET);
      return;
    }

    const run = () => {
      const host = root.current;
      const g = ghost.current;
      if (!host || !g) return;
      const sizeEl = host.querySelector<HTMLElement>('[data-scrub="size"]');
      const weightEl = host.querySelector<HTMLElement>('[data-scrub="tracking"]');
      if (!sizeEl || !weightEl || sizeEl.offsetParent === null) {
        setP(TARGET);
        return;
      }
      const hb = host.getBoundingClientRect();
      const pos = (el: HTMLElement) => {
        const r = el.getBoundingClientRect();
        return { x: r.left - hb.left + r.width / 2, y: r.top - hb.top + r.height / 2 };
      };
      const a = pos(sizeEl);
      const b = pos(weightEl);
      const state = { ...START };
      const apply = () =>
        setP({
          size: Math.round(state.size),
          weight: Math.round(state.weight / 10) * 10,
          tracking: Math.round(state.tracking),
          caret: true,
        });

      gsap.set(g, { x: hb.width * 0.55, y: hb.height * 0.9, autoAlpha: 0 });
      const t = gsap.timeline({ delay: 0.5, onComplete: () => setUserTurn(true) });
      t.to(g, { autoAlpha: 1, duration: 0.3 })
        .to(g, { x: a.x, y: a.y, duration: 0.9, ease: "power3.inOut" })
        .to(g, { scale: 0.88, duration: 0.1 })
        .add(() => setEditing(true))
        .to(state, {
          size: TARGET.size,
          weight: TARGET.weight,
          duration: 1.3,
          ease: "power2.inOut",
          onUpdate: () => {
            apply();
            pushLog();
          },
        })
        .to(g, { x: a.x + 46, duration: 1.3, ease: "power2.inOut" }, "<")
        .to(g, { scale: 1, duration: 0.1 })
        .to(g, { x: b.x, y: b.y, duration: 0.6, ease: "power3.inOut" })
        .to(g, { scale: 0.88, duration: 0.1 })
        .to(state, {
          tracking: TARGET.tracking,
          duration: 0.7,
          ease: "power2.inOut",
          onUpdate: () => {
            apply();
            pushLog();
          },
        })
        .to(g, { x: b.x - 26, duration: 0.7, ease: "power2.inOut" }, "<")
        .to(g, { scale: 1, duration: 0.1 })
        .add(() => setEditing(false))
        .to(g, { x: b.x + 70, y: b.y + 150, duration: 0.9, ease: "power3.inOut" })
        .to(g, { autoAlpha: 0, duration: 0.4 }, "+=1.2");
      tl.current = t;
    };

    if (window.__ocReady) run();
    else window.addEventListener("overcode:ready", run, { once: true });
    return () => {
      window.removeEventListener("overcode:ready", run);
      tl.current?.kill();
    };
  }, [pushLog]);

  const titleStyle = {
    fontSize: `clamp(2.5rem, ${(p.size / 1440) * 100}vw, ${p.size * 1.12}px)`,
    fontWeight: p.weight,
    letterSpacing: `${p.tracking / 100}em`,
  } as const;

  return (
    <section id="inicio" ref={root} className="hero" data-inspect="section#inicio">
      <div className="hero-gutter mono" aria-hidden>
        {Array.from({ length: 40 }, (_, i) => (
          <span key={i}>{i + 1}</span>
        ))}
      </div>

      <div className="hero-meta mono">
        <span>
          <span className="muted">src /</span> inicio.tsx <span className="hero-live">● ao vivo</span>
        </span>
        <span className="muted sb-hide-sm">{site.coords}</span>
      </div>

      <div className="hero-grid">
        <div className="hero-main">
          <div className={`hero-title-wrap ${editing ? "is-editing" : ""}`}>
            <span className="hero-dims mono" aria-hidden>
              h1.title <b>{dims}</b>
            </span>
            <h1 ref={titleRef} className="hero-title" style={titleStyle}>
              Software sob medida, do primeiro commit ao <span className="accent">deploy.</span>
              {p.caret && <span className="caret" aria-hidden />}
            </h1>
          </div>

          <div className="hero-bottom">
            <p className="hero-sub">
              Sites, sistemas, apps, agentes de IA e segurança para empresas que cansaram de template. Quatro devs de
              Parnaíba cuidando do seu projeto da primeira linha de código até ele estar no ar.
            </p>
            <div className="hero-ctas">
              <a
                className="btn btn--accent"
                href="#contato"
                onClick={(e) => {
                  e.preventDefault();
                  scrollToId("contato");
                }}
              >
                [ iniciar projeto ]
              </a>
              <a
                className="btn btn--ghost"
                href="#projetos"
                onClick={(e) => {
                  e.preventDefault();
                  scrollToId("projetos");
                }}
              >
                ver projetos ↓
              </a>
            </div>
          </div>
        </div>

        <aside className="hero-panel" aria-label="Editor das propriedades do título">
          <div className="panel-tabs mono">
            <span className="panel-tab is-active">inicio.tsx</span>
            <span className="panel-tab">globals.css</span>
            <span className="panel-dots" aria-hidden>
              <i />
              <i />
              <i />
            </span>
          </div>
          <pre className="code mono">
            <code>
              <span className="ln">1</span>
              <span className="kw">export function</span> <span className="fn">Hero</span>() {"{"}
              {"\n"}
              <span className="ln">2</span>
              {"  "}
              <span className="kw">return</span> (
              {"\n"}
              <span className="ln">3</span>
              {"    "}&lt;<span className="fn">Title</span>
              {"\n"}
              <span className="ln">4</span>
              {"      "}
              <span className="pr">size</span>={"{"}
              <Scrub k="size" value={p.size} onChange={change} onGrab={grab} />
              {"}"}
              {"\n"}
              <span className="ln">5</span>
              {"      "}
              <span className="pr">weight</span>={"{"}
              <Scrub k="weight" value={p.weight} onChange={change} onGrab={grab} />
              {"}"}
              {"\n"}
              <span className="ln">6</span>
              {"      "}
              <span className="pr">tracking</span>={"{"}
              <Scrub k="tracking" value={p.tracking} onChange={change} onGrab={grab} />
              {"}"}
              {"\n"}
              <span className="ln">7</span>
              {"      "}
              <span className="pr">caret</span>={"{"}
              <button
                className="toggle"
                onClick={() => {
                  grab();
                  setP((v) => ({ ...v, caret: !v.caret }));
                  pushLog();
                }}
              >
                {String(p.caret)}
              </button>
              {"}"}
              {"\n"}
              <span className="ln">8</span>
              {"    "}&gt;
              {"\n"}
              <span className="ln">9</span>
              {"      "}
              <span className="str">Software sob medida…</span>
              {"\n"}
              <span className="ln">10</span>
              {"    "}&lt;/<span className="fn">Title</span>&gt;
              {"\n"}
              <span className="ln">11</span>
              {"  "})
              {"\n"}
              <span className="ln">12</span>
              {"}"}
            </code>
          </pre>
          <div className={`panel-hint mono ${userTurn ? "is-on" : ""}`}>
            <span className="accent-ink">sua vez:</span> arraste os números ↔
            <span className="muted"> · setas também funcionam</span>
          </div>
          <div className="console mono" aria-live="polite">
            {logs.map((l, i) => (
              <p key={`${l}-${i}`}>{l}</p>
            ))}
          </div>
        </aside>

        <div ref={ghost} className="ghost" aria-hidden>
          <svg width="16" height="18" viewBox="0 0 16 18">
            <path d="M1 1 L1 15 L5 11 L8 17 L10.5 16 L7.6 10 L13 10 Z" fill="currentColor" stroke="#05060d" />
          </svg>
          <span className="ghost-tag mono">george</span>
        </div>
      </div>
    </section>
  );
}
