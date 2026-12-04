"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { team } from "@/lib/data";
import SectionHead from "./SectionHead";

export default function Team() {
  const root = useRef<HTMLElement>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.from(".tm-card", {
        y: 40,
        opacity: 0,
        stagger: 0.08,
        duration: 0.8,
        ease: "power3.out",
        scrollTrigger: { trigger: ".tm-grid", start: "top 80%", toggleActions: "play none none reverse" },
      });
      // No celular (sem hover), a foto ganha cor quando entra na tela
      if (!window.matchMedia("(hover: hover)").matches) {
        gsap.utils.toArray<HTMLElement>(".tm-card").forEach((el) => {
          gsap.to(el, {
            scrollTrigger: {
              trigger: el,
              start: "top 65%",
              end: "bottom 35%",
              toggleClass: "is-lit",
            },
          });
        });
      }
    }, root);
    return () => ctx.revert();
  }, []);

  return (
    <section id="equipe" ref={root} className="section section--dark" data-inspect="section#equipe">
      <SectionHead n="04" file="equipe.json" label="contributors" />
      <div className="wrap">
        <div className="tm-head">
          <h2 className="display h2">
            Quatro devs.
            <br />
            <span className="accent">Nenhum intermediário.</span>
          </h2>
          <p className="lead muted">
            Quem conversa com você sobre o projeto é quem escreve, testa e publica. Cada um cuida de uma parte, e todo
            mundo revisa o código de todo mundo.
          </p>
        </div>

        <ul className="tm-grid">
          {team.map((m, i) => (
            <li key={m.id} className="tm-card">
              <div className="tm-photo">
                {m.photo ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={m.photo} alt={`Foto de ${m.name}`} loading="lazy" />
                ) : (
                  <span className="tm-mono display" aria-label={`${m.name}, foto em breve`}>
                    {m.initials}
                  </span>
                )}
                <span className="tm-idx mono">0{i + 1}</span>
                <i className="hdl hdl--tl" aria-hidden />
                <i className="hdl hdl--tr" aria-hidden />
                <i className="hdl hdl--bl" aria-hidden />
                <i className="hdl hdl--br" aria-hidden />
                <span className="tm-dims mono" aria-hidden>
                  img.{m.id} · 4:5
                </span>
              </div>
              <p className="tm-handle mono">@{m.handle}</p>
              <h3 className="tm-name display">{m.name}</h3>
              <p className="tm-role mono">{m.role}</p>
              <p className="tm-bio">{m.bio}</p>
              <a className="tm-gh mono" href={m.github} target="_blank" rel="noreferrer">
                github ↗
              </a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
