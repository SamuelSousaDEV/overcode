"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Notch } from "./SectionHead";
import { scrollToId } from "./SmoothScroll";

gsap.registerPlugin(ScrollTrigger);

const LAYERS = 5;

type Props = {
  id: string;
  n: string;
  file: string;
  small: string; // frase que cabe no frame
  big: [string, string]; // frase que estoura o frame (duas linhas)
  cta: string;
  tone?: "paper" | "dark";
};

// Transição entre seções: a frase começa dentro de um frame com âncoras
// e, conforme você rola, cresce até estourar o frame, deixando um rastro de camadas.
export default function Interlude({ id, n, file, small, big, cta, tone = "paper" }: Props) {
  const root = useRef<HTMLElement>(null);
  const [pct, setPct] = useState(73);
  const [dims, setDims] = useState("");

  useEffect(() => {
    const ctx = gsap.context(() => {
      const mm = gsap.matchMedia();
      mm.add(
        {
          motion: "(prefers-reduced-motion: no-preference)",
          reduce: "(prefers-reduced-motion: reduce)",
        },
        (c) => {
          const { reduce } = c.conditions as { reduce: boolean };
          const frame = root.current!.querySelector<HTMLElement>(".il-frame")!;
          const slot = root.current!.querySelector<HTMLElement>(".il-slot")!;
          const burst = root.current!.querySelector<HTMLElement>(".il-burst")!;
          const layers = gsap.utils.toArray<HTMLElement>(".il-layer", root.current);
          const ro = new ResizeObserver(() => {
            const r = frame.getBoundingClientRect();
            setDims(`W ${Math.round(r.width)} × H ${Math.round(r.height)}`);
          });
          ro.observe(frame);

          if (reduce) {
            gsap.set(layers.slice(1), { autoAlpha: 0 });
            gsap.set(".il-cta", { autoAlpha: 1, rotate: 0, scale: 1 });
            setPct(188);
            return () => ro.disconnect();
          }

          // posição inicial de cada camada = em cima do "slot" pequeno dentro do frame (técnica FLIP)
          const fromState = () => {
            const s = slot.getBoundingClientRect();
            const b = burst.getBoundingClientRect();
            const scale = s.width / b.width;
            return { x: s.left - b.left, y: s.top - b.top, scale };
          };

          const tl = gsap.timeline({
            scrollTrigger: {
              trigger: root.current!.querySelector(".il-pin"),
              start: "top top+=64",
              end: "+=180%",
              pin: true,
              scrub: 0.6,
              invalidateOnRefresh: true,
              onUpdate: (st) => setPct(Math.round(73 + Math.min(1, st.progress / 0.75) * 115)),
            },
          });
          layers.forEach((l, i) => {
            // a camada 0 é a da frente e para no lugar final; as de trás passam um pouco do ponto, formando o rastro
            const k = i;
            tl.fromTo(
              l,
              {
                x: () => fromState().x,
                y: () => fromState().y,
                scale: () => fromState().scale,
                transformOrigin: "0 0",
              },
              {
                // cresce a partir do centro e sobe um pouco a cada camada
                x: () => -(k * 0.035 * burst.offsetWidth) / 2 - k * 8,
                y: () => -(k * 0.035 * burst.offsetHeight) / 2 - k * burst.offsetHeight * 0.075,
                scale: 1 + k * 0.035,
                ease: "power2.inOut",
                duration: 1,
              },
              0.05 + (LAYERS - 1 - i) * 0.045
            );
          });
          tl.fromTo(
            ".il-cta",
            { autoAlpha: 0, rotate: -90, scale: 0.4 },
            { autoAlpha: 1, rotate: 0, scale: 1, duration: 0.35, ease: "back.out(1.6)" },
            ">-0.1"
          );
          return () => ro.disconnect();
        }
      );
    }, root);
    return () => ctx.revert();
  }, []);

  const Rows = () => (
    <>
      <span className="il-row">{big[0]}</span>
      <span className="il-row">{big[1]}</span>
    </>
  );

  return (
    <section id={id} ref={root} className={`section interlude section--${tone}`} data-inspect={`section#${id}`}>
      <Notch n={n} file={file} />
      <div className="il-pin">
        <div className="il-stage wrap">
          <div className="il-frame">
            {Array.from({ length: 8 }, (_, i) => (
              <i key={i} className={`il-a il-a--${i}`} aria-hidden />
            ))}
            <span className="il-tag mono" aria-hidden>
              {dims || "W 000 × H 000"}
            </span>
            <p className="il-small display">
              <span className="il-row">{small}</span>
              <span className="il-slot" aria-hidden>
                <Rows />
              </span>
            </p>
          </div>

          <div className="il-burst display" aria-label={`${big[0]} ${big[1]}`}>
            <div className="il-ghost" aria-hidden>
              <Rows />
            </div>
            {Array.from({ length: LAYERS }, (_, i) => (
              <div key={i} className="il-layer" aria-hidden style={{ zIndex: LAYERS - i }}>
                <Rows />
              </div>
            ))}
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
            <span className={pct > 100 ? "is-over" : ""}>
              container {String(pct).padStart(3, "0")}% · overflow: {pct > 100 ? "visible" : "hidden"}
            </span>
            <span className="muted">role ↓</span>
          </p>
        </div>
      </div>
    </section>
  );
}
