"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import SectionHead from "./SectionHead";

gsap.registerPlugin(ScrollTrigger);

const REMOVED = [
  "tema comprado, igual ao do concorrente",
  "catorze plugins pra fazer o básico",
  "demora uma eternidade pra abrir no 4G",
  "ninguém sabe quem tem a senha",
];
const ADDED = [
  "layout desenhado pro seu negócio",
  "só o código que precisa existir",
  "rápido no celular, de verdade",
  "repositório, domínio e acessos no seu nome",
];

export default function Manifesto() {
  const root = useRef<HTMLElement>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      const mm = gsap.matchMedia();
      mm.add(
        {
          desktop: "(min-width: 900px) and (prefers-reduced-motion: no-preference)",
          mobile: "(max-width: 899px) and (prefers-reduced-motion: no-preference)",
        },
        (c) => {
          const { desktop } = c.conditions as { desktop: boolean };
          const tl = gsap.timeline({
            scrollTrigger: desktop
              ? { trigger: ".mf-stage", start: "top top+=64", end: "+=160%", scrub: 0.6, pin: true }
              : { trigger: ".mf-diff", start: "top 75%", end: "bottom 45%", scrub: 0.6 },
          });
          tl.from(".mf-statement .w", { opacity: 0.12, stagger: 0.08, duration: 0.4 }, 0);
          gsap.utils.toArray<HTMLElement>(".mf-del").forEach((el, i) => {
            tl.to(el, { "--strike": "100%", duration: 0.35 }, 0.25 + i * 0.3).to(
              el,
              { opacity: 0.38, duration: 0.2 },
              ">-0.05"
            );
          });
          gsap.utils.toArray<HTMLElement>(".mf-add").forEach((el, i) => {
            tl.fromTo(
              el,
              { clipPath: "inset(0 100% 0 0)" },
              { clipPath: "inset(0 0% 0 0)", duration: 0.35, ease: "none" },
              1.4 + i * 0.3
            );
          });
          tl.from(".mf-stat", { opacity: 0, y: 8, duration: 0.3 }, ">");
        }
      );
    }, root);
    return () => ctx.revert();
  }, []);

  const statement = "Template resolve o problema de todo mundo. Código resolve o seu.";

  return (
    <section id="manifesto" ref={root} className="section section--paper" data-inspect="section#manifesto">
      <SectionHead n="01" file="readme.md" label="manifesto" />
      <div className="mf-stage wrap">
        <h2 className="mf-statement display">
          {statement.split(" ").map((w, i) => (
            <span key={i} className={`w ${w.startsWith("Código") || w === "seu." ? "accent" : ""}`}>
              {w}{" "}
            </span>
          ))}
        </h2>

        <div className="mf-diff window window--light mono" aria-label="Diferença entre um site de template e um site da Overcode">
          <div className="window-bar">
            <span>diff --git a/seu-site b/seu-site</span>
            <span className="muted">readme.md</span>
          </div>
          <div className="mf-body">
            <p className="mf-hunk">@@ -1,4 +1,4 @@ o que muda quando o código é seu</p>
            {REMOVED.map((l) => (
              <p key={l} className="mf-line mf-del">
                <span className="mf-sign">-</span>
                <span className="mf-text">{l}</span>
              </p>
            ))}
            {ADDED.map((l) => (
              <p key={l} className="mf-line mf-add">
                <span className="mf-sign">+</span>
                <span className="mf-text">{l}</span>
              </p>
            ))}
            <p className="mf-stat">1 file changed, 4 insertions(+), 4 deletions(-)</p>
          </div>
        </div>
      </div>
    </section>
  );
}
