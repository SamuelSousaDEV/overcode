"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { projects, services, team } from "@/lib/data";
import { Notch } from "./SectionHead";

gsap.registerPlugin(ScrollTrigger);

const STATS = [
  { value: team.length, pad: 2, suffix: "", label: "devs no time" },
  { value: services.length, pad: 2, suffix: "", label: "frentes de trabalho" },
  { value: projects.length, pad: 2, suffix: "", label: "projetos no portfólio" },
  { value: 100, pad: 0, suffix: "%", label: "código escrito por nós" },
];

export default function Stats() {
  const root = useRef<HTMLElement>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (reduce) return;
      gsap.utils.toArray<HTMLElement>(".st-num").forEach((el) => {
        const end = Number(el.dataset.value);
        const pad = Number(el.dataset.pad);
        const obj = { v: 0 };
        gsap.to(obj, {
          v: end,
          duration: 1.4,
          ease: "power2.out",
          scrollTrigger: { trigger: el, start: "top 85%", toggleActions: "play none none reverse" },
          onUpdate: () => {
            el.textContent = String(Math.round(obj.v)).padStart(pad, "0");
          },
        });
      });
      gsap.fromTo(
        ".st-line .w",
        { yPercent: 110 },
        {
          yPercent: 0,
          stagger: 0.06,
          ease: "none",
          scrollTrigger: { trigger: ".st-line", start: "top 90%", end: "top 55%", scrub: true },
        }
      );
      const td = gsap.timeline({
        scrollTrigger: { trigger: ".st-todo", start: "top 85%", end: "top 50%", scrub: true },
      });
      td.fromTo(".st-todo-text", { "--strike": "0%" }, { "--strike": "100%", ease: "none" })
        .to(".st-todo-line", { opacity: 0.45, duration: 0.2 })
        .fromTo(".st-todo-done", { clipPath: "inset(0 100% 0 0)" }, { clipPath: "inset(0 0% 0 0)", ease: "none" });
    }, root);
    return () => ctx.revert();
  }, []);

  return (
    <section className="section section--accent stats" ref={root} aria-label="Números da Overcode" data-inspect="section.stats">
      <Notch n="--" file="stats.json" />
      <div className="wrap">
        <div className="st-top mono">
          <span>$ cat stats.json</span>
          <span>{"{ ok: true }"}</span>
        </div>
        <dl className="st-grid">
          {STATS.map((s) => (
            <div key={s.label} className="st-item">
              <dd className="display st-big">
                <span className="st-num" data-value={s.value} data-pad={s.pad}>
                  {String(s.value).padStart(s.pad, "0")}
                </span>
                {s.suffix}
              </dd>
              <dt className="mono">{s.label}</dt>
            </div>
          ))}
        </dl>
        <p className="st-line display" aria-label="Nada alugado. Tudo versionado.">
          {"Nada alugado. Tudo versionado.".split(" ").map((w, i) => (
            <span className="mask" key={i} aria-hidden>
              <span className="w">{w}&nbsp;</span>
            </span>
          ))}
        </p>
        <div className="st-todo mono" aria-label="Tarefa: refazer o site da empresa. Resolvido.">
          <p className="st-todo-line">
            <span className="st-todo-text">{"// TODO: refazer o site da empresa"}</span>
          </p>
          <p className="st-todo-done">✓ resolvido em produção · commit {"a7f3c2e"}</p>
        </div>
      </div>
    </section>
  );
}
