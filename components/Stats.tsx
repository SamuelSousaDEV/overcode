"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { projects, services, team } from "@/lib/data";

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
    }, root);
    return () => ctx.revert();
  }, []);

  return (
    <section className="section section--accent stats" ref={root} aria-label="Números da Overcode" data-inspect="section.stats">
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
      </div>
    </section>
  );
}
