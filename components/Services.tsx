"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { memberById, services } from "@/lib/data";
import SectionHead from "./SectionHead";
import Avatar from "./Avatar";

gsap.registerPlugin(ScrollTrigger);

const N = services.length;

export default function Services() {
  const root = useRef<HTMLElement>(null);
  const termInner = useRef<HTMLDivElement>(null);
  const [prog, setProg] = useState(0); // 0..N
  const [pinned, setPinned] = useState(false);

  useEffect(() => {
    const ctx = gsap.context(() => {
      const mm = gsap.matchMedia();
      mm.add("(min-width: 900px) and (prefers-reduced-motion: no-preference)", () => {
        setPinned(true);
        ScrollTrigger.create({
          trigger: ".sv-stage",
          start: "top top+=64",
          end: `+=${N * 70}%`,
          pin: true,
          scrub: true,
          onUpdate: (s) => setProg(Math.min(N - 0.0001, s.progress * N)),
        });
        return () => setPinned(false);
      });
    }, root);
    return () => ctx.revert();
  }, []);

  const idx = Math.floor(prog);
  const sub = prog - idx;
  const current = services[pinned ? idx : 0];
  const finalOn = pinned && idx === N - 1 && sub > 0.85;

  // Mantém o bloco ativo visível dentro do terminal
  useEffect(() => {
    const inner = termInner.current;
    if (!inner || !pinned) return;
    const block = inner.querySelector<HTMLElement>(`[data-block="${idx}"]`);
    if (!block) return;
    const parentH = inner.parentElement!.clientHeight;
    // na última etapa a linha final entra embaixo do bloco: rola até o fim do terminal
    const bottom = finalOn ? inner.offsetHeight : block.offsetTop + block.offsetHeight + 24;
    const target = Math.max(0, bottom - parentH);
    gsap.to(inner, { y: -target, duration: 0.5, ease: "power3.out", overwrite: true });
  }, [idx, pinned, finalOn]);

  const linesShown = (i: number, total: number) => {
    if (!pinned) return total;
    if (i < idx) return total;
    if (i > idx) return 0;
    return Math.min(total, Math.floor(sub * (total + 1.4)));
  };

  return (
    <section id="servicos" ref={root} className="section section--dark" data-inspect="section#servicos">
      <SectionHead n="02" file="servicos.ts" label="serviços" />

      <div className={`sv-stage wrap ${pinned ? "is-pinned" : ""}`}>
        <div className="sv-left">
          <h2 className="display h2">
            Um time.
            <br />
            <span className="accent">Cinco frentes.</span>
          </h2>
          <p className="lead muted">
            Cada frente tem um dono no time. Você fala com quem está escrevendo o código, sem intermediário.
          </p>

          {pinned && (
            <div className="sv-current" key={current.code}>
              <div className="sv-count mono">
                <span className="sv-count-n">{String(idx + 1).padStart(2, "0")}</span>
                <span className="muted">/{String(N).padStart(2, "0")}</span>
                <span className="sv-code">{current.code.toUpperCase()}</span>
              </div>
              <h3 className="sv-title display">{current.title}</h3>
              <p className="sv-desc">{current.desc}</p>
              <div className="sv-meta">
                <div className="tags mono">
                  {current.tags.map((t) => (
                    <span key={t} className="tag">
                      {t}
                    </span>
                  ))}
                </div>
                <div className="owners mono">
                  {current.owners.map((o) => (
                    <span key={o} className="owner">
                      <Avatar member={memberById(o)} size={22} />@{memberById(o).handle}
                    </span>
                  ))}
                </div>
              </div>
              <div className="sv-progress" aria-hidden>
                {services.map((s, i) => (
                  <span key={s.code} className={i < idx ? "is-done" : i === idx ? "is-on" : ""}>
                    <i style={{ transform: `scaleX(${i < idx ? 1 : i === idx ? sub : 0})` }} />
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="sv-term window mono" aria-label="Terminal com os serviços">
          <div className="window-bar">
            <span>zsh — overcode</span>
            <span className="muted">{pinned ? `${String(idx + 1).padStart(2, "0")}/${String(N).padStart(2, "0")}` : "5 módulos"}</span>
          </div>
          <div className="sv-term-body">
            <div ref={termInner} className="sv-term-inner">
              {services.map((s, i) => {
                const shown = linesShown(i, s.steps.length + 1);
                const visible = !pinned || i <= idx;
                return (
                  <div
                    key={s.code}
                    data-block={i}
                    className={`sv-block ${pinned && i === idx ? "is-active" : ""} ${visible ? "" : "is-hidden"}`}
                  >
                    <p className="sv-cmd">
                      <span className="accent-ink">$</span> overcode run <b>{s.code}</b>
                    </p>
                    {!pinned && (
                      <div className="sv-mobile-head">
                        <h3 className="display">{s.title}</h3>
                        <p>{s.desc}</p>
                      </div>
                    )}
                    {s.steps.map((st, j) => (
                      <p key={st} className={`sv-line ${j < shown ? "is-on" : ""}`}>
                        <span className="muted">▸</span> {st}
                        <span className="sv-dots" />
                        <span className="sv-ok">ok</span>
                      </p>
                    ))}
                    <p className={`sv-done ${shown > s.steps.length ? "is-on" : ""}`}>
                      ✓ {s.code} pronto ·{" "}
                      {s.owners.map((o) => `@${memberById(o).handle}`).join(" + ")}
                    </p>
                  </div>
                );
              })}
              {finalOn && (
                <p className="sv-final">
                  <span className="accent-ink">→</span> 5 módulos no ar. Qual deles o seu negócio precisa?
                </p>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
