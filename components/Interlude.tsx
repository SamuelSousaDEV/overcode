"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Notch } from "./SectionHead";
import { scrollToId } from "./SmoothScroll";

gsap.registerPlugin(ScrollTrigger);

const ECHOES = 6;

type Props = {
  id: string;
  n: string;
  file: string;
  small: string; // frase que cabe no frame
  big: [string, string]; // frase que estoura o frame (duas linhas)
  hl?: string; // palavra destacada em azul
  cta: string;
};

// Transição entre seções: a frase nasce dentro de um frame com âncoras e, conforme você rola,
// cresce até estourar o frame. Atrás dela ficam ecos em contorno azul, recuando em profundidade.
export default function Interlude({ id, n, file, small, big, hl, cta }: Props) {
  const root = useRef<HTMLElement>(null);
  const [pct, setPct] = useState(73);
  const [dims, setDims] = useState("W 000 × H 000");

  useEffect(() => {
    const ctx = gsap.context(() => {
      const frame = root.current!.querySelector<HTMLElement>(".il-frame")!;
      const slot = root.current!.querySelector<HTMLElement>(".il-slot")!;
      const burst = root.current!.querySelector<HTMLElement>(".il-burst")!;
      const front = root.current!.querySelector<HTMLElement>(".il-front")!;
      const echoes = gsap.utils.toArray<HTMLElement>(".il-echo", root.current);
      const ro = new ResizeObserver(() => {
        const r = frame.getBoundingClientRect();
        setDims(`W ${Math.round(r.width)} × H ${Math.round(r.height)}`);
      });
      ro.observe(frame);

      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: reduce)", () => {
        setPct(188);
        gsap.set(".il-cta", { autoAlpha: 1 });
        root.current!.classList.add("is-over");
      });
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        // ponto de partida = em cima do "slot" pequeno dentro do frame (técnica FLIP)
        const from = () => {
          const s = slot.getBoundingClientRect();
          const b = burst.getBoundingClientRect();
          return { x: s.left - b.left, y: s.top - b.top, scale: s.width / b.width };
        };
        // destino de cada eco: menor e mais alto, centralizado, como se recuasse na tela
        const echoTo = (k: number) => {
          const s = 1 - k * 0.05;
          const W = burst.offsetWidth;
          const H = burst.offsetHeight;
          return { x: (W * (1 - s)) / 2, y: (H * (1 - s)) / 2 - k * H * 0.13, scale: s };
        };

        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: root.current!.querySelector(".il-pin"),
            start: "top top+=64",
            end: "+=280%",
            pin: true,
            scrub: 0.7,
            invalidateOnRefresh: true,
            onUpdate: (st) => {
              const v = Math.round(73 + Math.min(1, st.progress / 0.5) * 115);
              setPct(v);
              root.current?.classList.toggle("is-over", v > 100);
            },
          },
        });

        // a frase da frente sai primeiro; cada eco vem logo atrás, deixando um rastro
        tl.fromTo(
          front,
          { transformOrigin: "0 0", x: () => from().x, y: () => from().y, scale: () => from().scale },
          { x: 0, y: 0, scale: 1, ease: "power3.inOut", duration: 1 },
          0
        );
        echoes.forEach((el, i) => {
          const k = i + 1;
          tl.fromTo(
            el,
            { transformOrigin: "0 0", x: () => from().x, y: () => from().y, scale: () => from().scale, opacity: 0 },
            {
              x: () => echoTo(k).x,
              y: () => echoTo(k).y,
              scale: () => echoTo(k).scale,
              opacity: Math.max(0.15, 0.9 - k * 0.13),
              ease: "power3.inOut",
              duration: 1,
            },
            k * 0.06
          );
        });
        tl.fromTo(
          ".il-cta",
          { autoAlpha: 0, y: 24, clipPath: "inset(0 100% 0 0)" },
          { autoAlpha: 1, y: 0, clipPath: "inset(0 0% 0 0)", duration: 0.4, ease: "power3.out" },
          ">-0.15"
        );
        // segura a tela com o botão na vista por um tempo antes de soltar o pin
        tl.to({}, { duration: 1.1 });
      });
      return () => ro.disconnect();
    }, root);
    return () => ctx.revert();
  }, []);

  const Rows = ({ mark }: { mark?: boolean }) => (
    <>
      {big.map((row, r) => (
        <span key={r} className="il-row">
          {mark && hl && row.includes(hl) ? (
            <>
              {row.slice(0, row.indexOf(hl))}
              <span className="il-hl">{hl}</span>
              {row.slice(row.indexOf(hl) + hl.length)}
            </>
          ) : (
            row
          )}
        </span>
      ))}
    </>
  );

  return (
    <section id={id} ref={root} className="section interlude section--paper" data-inspect={`section#${id}`}>
      <Notch n={n} file={file} />
      <div className="il-pin">
        <div className="il-stage wrap">
          <div className="il-frame">
            {Array.from({ length: 8 }, (_, i) => (
              <i key={i} className={`il-a il-a--${i}`} aria-hidden />
            ))}
            <span className="il-tag mono" aria-hidden>
              {dims}
              <b> · overflow</b>
            </span>
            <span className="il-warn mono" aria-hidden>
              ⚠ o conteúdo é maior que o container
            </span>
            <p className="il-small display">
              <span className="il-row">{small}</span>
              <span className="il-slot" aria-hidden>
                <Rows />
              </span>
            </p>
          </div>

          <div className="il-burst display" aria-label={big.join(" ")}>
            <div className="il-ghost" aria-hidden>
              <Rows />
            </div>
            {Array.from({ length: ECHOES }, (_, i) => (
              <div
                key={i}
                className="il-layer il-echo"
                aria-hidden
                style={{ zIndex: ECHOES - i }}
              >
                <Rows />
              </div>
            ))}
            <div className="il-layer il-front" aria-hidden style={{ zIndex: ECHOES + 1 }}>
              <Rows mark />
            </div>
          </div>

          <div className="il-cta-slot">
            <a
              href="#contato"
              className="il-cta mono"
              onClick={(e) => {
                e.preventDefault();
                scrollToId("contato");
              }}
            >
              <span className="roll" data-alt="bora codar →">
                <span>{cta} →</span>
              </span>
            </a>
          </div>

          <p className="il-hud mono">
            <span className="il-pct">
              container {String(pct).padStart(3, "0")}% · overflow: {pct > 100 ? "visible" : "hidden"}
            </span>
            <span className="muted">role ↓</span>
          </p>
        </div>
      </div>
    </section>
  );
}
