"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import gsap from "gsap";
import { site } from "@/lib/data";
import { scrollToId } from "./SmoothScroll";

type Props = { size: number; weight: number; tracking: number; caret: boolean };
type NumKey = "size" | "weight" | "tracking";

const LIMITS: Record<NumKey, { min: number; max: number; step: number; px: number }> = {
  size: { min: 24, max: 150, step: 1, px: 0.35 },
  weight: { min: 300, max: 800, step: 10, px: 2.2 },
  tracking: { min: -8, max: 4, step: 1, px: 0.06 },
};

// estilo "padrão" de uma caixa de texto recém-criada e o estilo final do título
const START: Props = { size: 28, weight: 400, tracking: 0, caret: true };
const TARGET: Props = { size: 96, weight: 700, tracking: -4, caret: true };

const T1 = "Software sob medida, do primeiro commit ao ";
const T2 = "deploy.";
const TITLE = T1 + T2;
const SUB =
  "Sites, sistemas, apps, agentes de IA e segurança para empresas que cansaram de template. Quatro devs de Parnaíba cuidando do seu projeto da primeira linha de código até ele estar no ar.";

function clamp(v: number, k: NumKey) {
  const { min, max, step } = LIMITS[k];
  return Math.min(max, Math.max(min, Math.round(v / step) * step));
}

// tamanho em px escala com a largura da tela; o piso também é proporcional ao tamanho,
// senão no celular tudo travava em 40px e arrastar as âncoras não mudava nada
const fontSizeFor = (size: number) =>
  `clamp(${Math.max(size * 0.42, Math.min(size, 16)).toFixed(2)}px, ${(size / 1440) * 100}vw, ${size * 1.12}px)`;

function Scrub({
  k,
  value,
  onChange,
  onGrab,
  hot,
}: {
  k: NumKey;
  value: number;
  onChange: (k: NumKey, v: number) => void;
  onGrab: () => void;
  hot: boolean;
}) {
  const start = useRef<{ x: number; v: number } | null>(null);
  const end = () => {
    start.current = null;
    document.documentElement.classList.remove("is-scrubbing");
  };
  return (
    <span
      className={`scrub ${hot ? "is-hot" : ""}`}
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
      onPointerUp={end}
      onPointerCancel={end}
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

const ANCHORS = ["tl", "t", "tr", "r", "br", "b", "bl", "l"] as const;
type Anchor = (typeof ANCHORS)[number];

export default function Hero() {
  const [p, setP] = useState<Props>(TARGET);
  const [typed, setTyped] = useState(TITLE.length);
  const [inserted, setInserted] = useState(true); // o bloco <Title> já existe no código
  const [hot, setHot] = useState<NumKey | null>(null);
  const [logs, setLogs] = useState<string[]>(["[dev] pronto em http://overcode-ten.vercel.app"]);
  const [dims, setDims] = useState("W 000 × H 000");
  const [pos, setPos] = useState("X 0000 Y 0000");
  const [userTurn, setUserTurn] = useState(false);
  const [ready, setReady] = useState(false);
  const [intro, setIntro] = useState(false); // durante a abertura a caixa tem o tamanho final reservado
  const [edited, setEdited] = useState(false);

  const root = useRef<HTMLElement>(null);
  const wrapRef = useRef<HTMLDivElement>(null);
  const selRef = useRef<HTMLDivElement>(null);
  const measureRef = useRef<HTMLHeadingElement>(null);
  const drawRef = useRef<HTMLDivElement>(null);
  const ghost = useRef<HTMLDivElement>(null);
  const tl = useRef<gsap.core.Timeline | null>(null);
  const logTimer = useRef<number | undefined>(undefined);
  const box = useRef({ w: 0, h: 0 });

  const log = useCallback((line: string) => setLogs((l) => [...l.slice(-2), line]), []);

  const pushLog = useCallback(() => {
    window.clearTimeout(logTimer.current);
    logTimer.current = window.setTimeout(() => {
      log(`[hmr] inicio.tsx atualizado · ${8 + Math.round(Math.random() * 14)}ms`);
    }, 140);
  }, [log]);

  const change = useCallback(
    (k: NumKey, v: number) => {
      setP((prev) => (prev[k] === v ? prev : { ...prev, [k]: v }));
      setEdited(true);
      pushLog();
    },
    [pushLog]
  );

  // O usuário pegou o controle: termina a abertura na hora
  const grab = useCallback(() => {
    if (tl.current) {
      tl.current.progress(1).kill();
      tl.current = null;
    }
    gsap.to(ghost.current, { autoAlpha: 0, duration: 0.3 });
    setIntro(false);
    setHot(null);
    setUserTurn(true);
  }, []);

  // Mede quanto o título vai ocupar com o estilo final (pra caixa já ser desenhada nesse tamanho)
  const measure = useCallback(() => {
    const m = measureRef.current;
    if (!m) return;
    box.current = { w: m.offsetWidth, h: m.offsetHeight };
  }, []);

  // Medidas ao vivo da seleção (W × H e X/Y)
  useEffect(() => {
    const el = selRef.current;
    const host = root.current;
    if (!el || !host) return;
    const ro = new ResizeObserver(() => {
      const r = el.getBoundingClientRect();
      const h = host.getBoundingClientRect();
      setDims(`W ${String(Math.round(r.width)).padStart(3, "0")} × H ${String(Math.round(r.height)).padStart(3, "0")}`);
      setPos(`X ${String(Math.round(r.left - h.left)).padStart(4, "0")} Y ${String(Math.round(r.top - h.top)).padStart(4, "0")}`);
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  useLayoutEffect(() => {
    measure();
    document.fonts?.ready.then(measure);
  }, [measure]);

  // ───────── abertura ─────────
  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) {
      setUserTurn(true);
      setReady(true);
      return;
    }
    setP(START);
    setTyped(0);
    setInserted(false);
    setIntro(true);

    const run = () => {
      const host = root.current;
      const g = ghost.current;
      const wrap = wrapRef.current;
      const sel = selRef.current;
      const draw = drawRef.current;
      if (!host || !g || !wrap || !sel || !draw) return;
      measure();
      setReady(true);

      const hb = () => host.getBoundingClientRect();
      const at = (el: Element, fx: number, fy: number, dx = 0, dy = 0) => {
        const r = el.getBoundingClientRect();
        const h = hb();
        return { x: r.left - h.left + r.width * fx + dx, y: r.top - h.top + r.height * fy + dy };
      };
      const mode = (m: "arrow" | "cross" | "text") => () => g.setAttribute("data-mode", m);
      const st = { w: 0, h: 0, typed: 0, ...START };
      const apply = () =>
        setP({
          size: Math.round(st.size),
          weight: Math.round(st.weight / 10) * 10,
          tracking: Math.round(st.tracking),
          caret: true,
        });

      const sub = host.querySelector(".hero-sub")!;
      const ctas = host.querySelector(".hero-ctas")!;
      const scrubAt = (k: NumKey) => host.querySelector(`[data-scrub="${k}"]`)!;

      gsap.set(sel, { width: 0, height: 0, opacity: 0 });
      gsap.set(".hero-sub .w", { opacity: 0, y: 8 });
      gsap.set(".hero-ctas .btn", { clipPath: "inset(0 100% 0 0)" });
      gsap.set(g, { ...at(wrap, 0.55, 0.9), autoAlpha: 0, scale: 1 });
      g.setAttribute("data-mode", "arrow");

      const t = gsap.timeline({ delay: 0.5, onComplete: () => setUserTurn(true) });
      tl.current = t;

      // 1. o cursor chega e desenha a caixa de texto
      t.add(() => log("[dev] compilando inicio.tsx…"))
        .to(g, { autoAlpha: 1, duration: 0.25 })
        .to(g, { x: () => at(wrap, 0, 0).x, y: () => at(wrap, 0, 0).y, duration: 0.7, ease: "power3.inOut" })
        .add(mode("cross"))
        .to(g, { scale: 0.86, duration: 0.08 })
        .set(sel, { opacity: 1 })
        .to(st, {
          w: () => box.current.w,
          h: () => box.current.h,
          duration: 0.9,
          ease: "power2.inOut",
          onUpdate: () => gsap.set(sel, { width: st.w, height: st.h }),
        })
        .to(g, { x: () => at(wrap, 0, 0).x + box.current.w, y: () => at(wrap, 0, 0).y + box.current.h, duration: 0.9, ease: "power2.inOut" }, "<")
        .to(g, { scale: 1, duration: 0.08 })
        .add(() => {
          setInserted(true);
          log("[edit] <Title> criado em inicio.tsx");
        })

        // 2. clica dentro e digita no estilo padrão
        .add(mode("text"))
        .to(g, { x: () => at(wrap, 0, 0, 10).x, y: () => at(wrap, 0, 0, 0, 22).y, duration: 0.45, ease: "power3.inOut" })
        .to(st, {
          typed: TITLE.length,
          duration: 1.4,
          ease: "none",
          onUpdate: () => setTyped(Math.round(st.typed)),
        })

        // 3. vai no painel e ajusta cada prop: o texto cresce até preencher a caixa
        .add(mode("arrow"));

      const edit = (k: NumKey, to: number, dur: number, dx: number) => {
        t.to(g, { x: () => at(scrubAt(k), 0.5, 0.55).x, y: () => at(scrubAt(k), 0.5, 0.55).y, duration: 0.55, ease: "power3.inOut" })
          .add(() => setHot(k))
          .to(g, { scale: 0.86, duration: 0.08 })
          .to(st, {
            [k]: to,
            duration: dur,
            ease: "power2.inOut",
            onUpdate: () => {
              apply();
              pushLog();
            },
          })
          .to(g, { x: `+=${dx}`, duration: dur, ease: "power2.inOut" }, "<")
          .to(g, { scale: 1, duration: 0.08 })
          .add(() => setHot(null));
      };
      edit("size", TARGET.size, 1.2, 60);
      edit("weight", TARGET.weight, 0.6, 30);
      edit("tracking", TARGET.tracking, 0.5, -24);
      t.add(() => log("[css] globals.css aplicado · 4ms"));

      // 4. desenha a caixa do parágrafo e escreve o texto
      const drawBox = (el: Element) => {
        t.add(mode("cross"))
          .to(g, { x: () => at(el, 0, 0).x, y: () => at(el, 0, 0).y, duration: 0.55, ease: "power3.inOut" })
          .set(draw, {
            left: () => at(el, 0, 0).x,
            top: () => at(el, 0, 0).y,
            width: 0,
            height: 0,
            autoAlpha: 1,
          })
          .to(draw, {
            width: () => el.getBoundingClientRect().width,
            height: () => el.getBoundingClientRect().height,
            duration: 0.5,
            ease: "power2.inOut",
          })
          .to(g, { x: () => at(el, 1, 1).x, y: () => at(el, 1, 1).y, duration: 0.5, ease: "power2.inOut" }, "<");
      };
      drawBox(sub);
      t.to(".hero-sub .w", { opacity: 1, y: 0, stagger: 0.012, duration: 0.35, ease: "power2.out" })
        .to(draw, { autoAlpha: 0, duration: 0.25 }, "<0.2");

      // 5. desenha os botões
      drawBox(ctas);
      t.to(".hero-ctas .btn", { clipPath: "inset(0 0% 0 0)", duration: 0.5, stagger: 0.12, ease: "power3.inOut" })
        .to(draw, { autoAlpha: 0, duration: 0.25 }, "<0.2")

        // 6. puxa a âncora da caixa do título pra mostrar que dá pra redimensionar
        .add(() => setIntro(false))
        .add(mode("arrow"))
        .to(g, { x: () => at(sel, 1, 1).x, y: () => at(sel, 1, 1).y, duration: 0.6, ease: "power3.inOut" })
        .to(g, { scale: 0.86, duration: 0.08 })
        .to(st, { size: 78, duration: 0.55, ease: "power2.inOut", onUpdate: apply })
        .to(g, { x: "-=90", y: "-=60", duration: 0.55, ease: "power2.inOut" }, "<")
        .to(st, { size: TARGET.size, duration: 0.55, ease: "power2.inOut", onUpdate: apply })
        .to(g, { x: "+=90", y: "+=60", duration: 0.55, ease: "power2.inOut" }, "<")
        .to(g, { scale: 1, duration: 0.08 })
        .to(g, { x: "+=110", y: "+=120", duration: 0.7, ease: "power3.inOut" })
        .to(g, { autoAlpha: 0, duration: 0.35 }, "+=0.6");
    };

    if (window.__ocReady) run();
    else window.addEventListener("overcode:ready", run, { once: true });
    const onResize = () => measure();
    window.addEventListener("resize", onResize);
    return () => {
      window.removeEventListener("overcode:ready", run);
      window.removeEventListener("resize", onResize);
      tl.current?.kill();
    };
  }, [log, pushLog, measure]);

  // Depois da abertura, a seleção acompanha o título (ignora a primeira renderização)
  const introSeen = useRef(false);
  useEffect(() => {
    if (intro) {
      introSeen.current = true;
      return;
    }
    if (!introSeen.current || !selRef.current) return;
    gsap.set(selRef.current, { clearProps: "width,height,opacity" });
  }, [intro]);

  // ───────── âncoras arrastáveis ─────────
  const anchorDrag = useRef<{ a: Anchor; x: number; y: number; w: number; h: number; size: number } | null>(null);
  const onAnchorDown = (a: Anchor) => (e: React.PointerEvent) => {
    e.preventDefault();
    grab();
    (e.target as HTMLElement).setPointerCapture(e.pointerId);
    const r = selRef.current!.getBoundingClientRect();
    anchorDrag.current = { a, x: e.clientX, y: e.clientY, w: r.width, h: r.height, size: p.size };
    document.documentElement.classList.add("is-scrubbing");
  };
  const onAnchorMove = (e: React.PointerEvent) => {
    const d = anchorDrag.current;
    if (!d) return;
    const dx = e.clientX - d.x;
    const dy = e.clientY - d.y;
    const sx = d.a.includes("l") ? -dx : d.a.includes("r") ? dx : 0;
    const sy = d.a.includes("t") ? -dy : d.a.includes("b") ? dy : 0;
    const ratio = sx && sy ? Math.max((d.w + sx) / d.w, (d.h + sy) / d.h) : sx ? (d.w + sx) / d.w : (d.h + sy) / d.h;
    change("size", clamp(d.size * ratio, "size"));
  };
  const onAnchorUp = () => {
    anchorDrag.current = null;
    document.documentElement.classList.remove("is-scrubbing");
  };

  const titleStyle = {
    fontSize: fontSizeFor(p.size),
    fontWeight: p.weight,
    letterSpacing: `${p.tracking / 100}em`,
  } as const;
  const targetStyle = {
    fontSize: fontSizeFor(TARGET.size),
    fontWeight: TARGET.weight,
    letterSpacing: `${TARGET.tracking / 100}em`,
  } as const;

  const chars = TITLE.split("");
  const childText = TITLE.slice(0, typed);

  const code: React.ReactNode[] = [
    <>
      <span className="kw">export function</span> <span className="fn">Hero</span>() {"{"}
    </>,
    <>
      {"  "}
      <span className="kw">return</span> (
    </>,
    <>
      {"    "}&lt;<span className="fn">Title</span>
    </>,
    <>
      {"      "}
      <span className="pr">size</span>={"{"}
      <Scrub k="size" value={p.size} onChange={change} onGrab={grab} hot={hot === "size"} />
      {"}"}
    </>,
    <>
      {"      "}
      <span className="pr">weight</span>={"{"}
      <Scrub k="weight" value={p.weight} onChange={change} onGrab={grab} hot={hot === "weight"} />
      {"}"}
    </>,
    <>
      {"      "}
      <span className="pr">tracking</span>={"{"}
      <Scrub k="tracking" value={p.tracking} onChange={change} onGrab={grab} hot={hot === "tracking"} />
      {"}"}
    </>,
    <>
      {"      "}
      <span className="pr">caret</span>={"{"}
      <button
        className="toggle"
        data-snap="alternar"
        onClick={() => {
          grab();
          setP((v) => ({ ...v, caret: !v.caret }));
          pushLog();
        }}
      >
        {String(p.caret)}
      </button>
      {"}"}
    </>,
    <>{"    "}&gt;</>,
    <>
      {"      "}
      <span className="str">
        {childText.length > 22 ? childText.slice(0, 22) + "…" : childText}
        {typed < TITLE.length && <span className="code-caret" />}
      </span>
    </>,
    <>
      {"    "}&lt;/<span className="fn">Title</span>&gt;
    </>,
    <>{"  "})</>,
    <>{"}"}</>,
  ];
  // linhas 3–10 (o bloco <Title>) só aparecem depois que a caixa é desenhada
  const isTitleLine = (i: number) => i >= 2 && i <= 9;

  return (
    <section id="inicio" ref={root} className={`hero ${ready ? "is-ready" : ""}`} data-inspect="section#inicio">
      <div className="hero-ruler mono" aria-hidden>
        {Array.from({ length: 16 }, (_, i) => (
          <span key={i}>{i * 100}</span>
        ))}
      </div>
      <div className="hero-gutter mono" aria-hidden>
        {Array.from({ length: 40 }, (_, i) => (
          <span key={i}>{i + 1}</span>
        ))}
      </div>

      <div className="hero-meta mono">
        <span>
          overcode · <span className="muted">time de devs · 4 contributors</span>
        </span>
        <span className="muted sb-hide-sm">{site.coords}</span>
      </div>

      <div className="hero-grid">
        <div className="hero-main">
          {/* medidor invisível: tamanho do título com o estilo final */}
          <h1 ref={measureRef} className="hero-title hero-measure" style={targetStyle} aria-hidden>
            {TITLE}
          </h1>

          <div
            ref={wrapRef}
            className={`hero-title-wrap ${intro ? "is-intro" : ""}`}
            style={intro ? { width: box.current.w || undefined, height: box.current.h || undefined } : undefined}
          >
            <h1 className="hero-title" style={titleStyle} aria-label={TITLE}>
              <span aria-hidden>
                {chars.map((c, i) => (
                  <span key={i} className={`${i >= T1.length ? "accent" : ""} ${i < typed ? "" : "tc-off"}`}>
                    {c}
                  </span>
                ))}
              </span>
              {p.caret && <span className="caret" aria-hidden />}
            </h1>

            {/* seleção estilo editor: borda, 8 âncoras e medidas */}
            <div ref={selRef} className="sel" aria-hidden>
              <span className="sel-tag mono">{dims}</span>
              {ANCHORS.map((a) => (
                <i
                  key={a}
                  className={`sel-a sel-a--${a}`}
                  onPointerDown={onAnchorDown(a)}
                  onPointerMove={onAnchorMove}
                  onPointerUp={onAnchorUp}
                  onPointerCancel={onAnchorUp}
                />
              ))}
              <span className="sel-foot mono">
                <span>{pos}</span>
                <span>
                  sora · {p.weight} · {p.size}px
                  {edited && (
                    <button
                      className="sel-reset"
                      onClick={() => {
                        setP(TARGET);
                        setEdited(false);
                        pushLog();
                      }}
                    >
                      ↺ redefinir
                    </button>
                  )}
                </span>
              </span>
            </div>
          </div>

          <div className="hero-bottom">
            <p className="hero-sub">
              {SUB.split(" ").map((w, i) => (
                <span key={i} className="w">
                  {w}{" "}
                </span>
              ))}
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
                <span className="roll" data-alt="[ bora codar ]">
                  <span>[ iniciar projeto ]</span>
                </span>
              </a>
              <a
                className="btn btn--ghost"
                href="#projetos"
                onClick={(e) => {
                  e.preventDefault();
                  scrollToId("projetos");
                }}
              >
                <span className="roll" data-alt="git log ↓">
                  <span>ver projetos ↓</span>
                </span>
              </a>
            </div>
          </div>
        </div>

        <aside className="hero-panel" aria-label="Editor das propriedades do título">
          <div className="panel-tabs mono">
            <span className="panel-tab is-active">inicio.tsx</span>
            <span className={`panel-tab ${inserted ? "is-loaded" : ""}`}>globals.css</span>
            <span className="panel-dots" aria-hidden>
              <i />
              <i />
              <i />
            </span>
          </div>
          <pre className="code mono">
            <code>
              {code.map((c, i) => (
                <span
                  key={i}
                  className={`cl-line ${isTitleLine(i) && !inserted ? "is-off" : ""} ${isTitleLine(i) && inserted ? "is-new" : ""}`}
                >
                  <span className="ln">{i + 1}</span>
                  {c}
                  {"\n"}
                </span>
              ))}
            </code>
          </pre>
          <div className={`panel-hint mono ${userTurn ? "is-on" : ""}`}>
            <span className="accent-ink">sua vez:</span> arraste as âncoras ou os números
            <span className="muted"> · setas também funcionam</span>
          </div>
          <div className="console mono" aria-live="polite">
            {logs.map((l, i) => (
              <p key={`${l}-${i}`}>{l}</p>
            ))}
          </div>
        </aside>
      </div>

      {/* caixa que o cursor "desenha" sobre o parágrafo e os botões */}
      <div ref={drawRef} className="draw-box" aria-hidden />

      <div ref={ghost} className="ghost" data-mode="arrow" aria-hidden>
        <svg className="ghost-arrow" width="16" height="18" viewBox="0 0 16 18">
          <path d="M1 1 L1 15 L5 11 L8 17 L10.5 16 L7.6 10 L13 10 Z" fill="currentColor" stroke="#05060d" />
        </svg>
        <svg className="ghost-cross" width="20" height="20" viewBox="0 0 20 20">
          <path d="M10 1 V19 M1 10 H19" stroke="currentColor" strokeWidth="1.5" />
        </svg>
        <svg className="ghost-text" width="12" height="20" viewBox="0 0 12 20">
          <path d="M2 1 H10 M6 1 V19 M2 19 H10" stroke="currentColor" strokeWidth="1.6" fill="none" />
        </svg>
        <span className="ghost-tag mono">george</span>
      </div>
    </section>
  );
}
