"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import gsap from "gsap";
import { fakeHash, memberById, projects, type Project, type ProjectKind } from "@/lib/data";
import SectionHead from "./SectionHead";
import Avatar from "./Avatar";
import Marquee from "./Marquee";

const FILTERS: { id: "todos" | ProjectKind; label: string }[] = [
  { id: "todos", label: "todos" },
  { id: "site", label: "sites" },
  { id: "sistema", label: "sistemas" },
  { id: "ia", label: "ia & automação" },
  { id: "app", label: "apps" },
];

function Preview({ p }: { p: Project }) {
  if (p.image) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={p.image} alt="" className="pv-img" />;
  }
  return (
    <div className="pv-code mono">
      <p>
        <span className="accent-ink">$</span> git show {fakeHash(p.slug)}
      </p>
      <p className="muted">Author: @{memberById(p.author).handle}</p>
      <p className="pv-name">{p.name}</p>
      <p className="pv-desc">{p.desc}</p>
      <p className="pv-stack">
        {p.stack.map((s) => (
          <span key={s} className="tag">
            {s}
          </span>
        ))}
      </p>
    </div>
  );
}

export default function Projects() {
  const [filter, setFilter] = useState<(typeof FILTERS)[number]["id"]>("todos");
  const [hover, setHover] = useState<Project | null>(null);
  const pv = useRef<HTMLDivElement>(null);
  const root = useRef<HTMLElement>(null);

  const list = useMemo(() => (filter === "todos" ? projects : projects.filter((p) => p.kind === filter)), [filter]);
  const count = (id: string) => (id === "todos" ? projects.length : projects.filter((p) => p.kind === id).length);

  useEffect(() => {
    const el = pv.current;
    if (!el) return;
    const xTo = gsap.quickTo(el, "x", { duration: 0.45, ease: "power3" });
    const yTo = gsap.quickTo(el, "y", { duration: 0.45, ease: "power3" });
    const onMove = (e: PointerEvent) => {
      xTo(e.clientX + 24);
      yTo(e.clientY - 120);
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, []);

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.from(".pj-row", {
        y: 24,
        opacity: 0,
        stagger: 0.04,
        duration: 0.6,
        ease: "power3.out",
        scrollTrigger: { trigger: ".pj-list", start: "top 85%", toggleActions: "play none none reverse" },
      });
    }, root);
    return () => ctx.revert();
  }, [filter]);

  return (
    <section id="projetos" ref={root} className="section section--paper" data-inspect="section#projetos">
      <SectionHead n="03" file="projetos.log" label="projetos" />
      <div className="wrap">
        <div className="pj-head">
          <h2 className="display h2">
            Projetos que já
            <br />
            estão <span className="accent">rodando.</span>
          </h2>
          <p className="lead pj-lead">
            Sites no ar, sistemas e automações com código aberto.{" "}
            <span className="only-mouse">Passe o mouse para ver, clique para abrir.</span>
            <span className="only-touch">Toque num projeto para abrir.</span>
          </p>
        </div>

      </div>
      <Marquee />
      <div className="wrap">
        <div className="pj-filters mono" role="tablist" aria-label="Filtrar projetos">
          <span className="muted">$ git log --oneline --</span>
          {FILTERS.map((f) => (
            <button
              key={f.id}
              role="tab"
              aria-selected={filter === f.id}
              className={`chip ${filter === f.id ? "is-on" : ""}`}
              onClick={() => setFilter(f.id)}
              disabled={count(f.id) === 0}
            >
              {f.label} <span className="chip-n">{count(f.id)}</span>
            </button>
          ))}
        </div>

        <ol className="pj-list" onPointerLeave={() => setHover(null)}>
          {list.map((p) => {
            const author = memberById(p.author);
            return (
              <li key={p.slug} className="pj-row">
                <a
                  href={p.href}
                  target="_blank"
                  rel="noreferrer"
                  className="pj-link"
                  onPointerEnter={(e) => e.pointerType === "mouse" && setHover(p)}
                  onFocus={() => setHover(null)}
                >
                  <span className="pj-hash mono">{fakeHash(p.slug)}</span>
                  <span className="pj-name display">{p.name}</span>
                  <span className="pj-desc">{p.desc}</span>
                  <span className="pj-kind mono">{p.kind}</span>
                  <span className="pj-author mono">
                    <Avatar member={author} size={22} />
                    <span className="pj-handle">@{author.handle}</span>
                  </span>
                  <span className={`pj-status mono pj-status--${p.status.replace(" ", "-")}`}>
                    {p.status === "no ar" ? "● no ar" : p.status === "demo" ? "▣ demo" : "◇ código aberto"}
                  </span>
                  <span className="pj-arrow" aria-hidden>
                    ↗
                  </span>
                  {p.image && (
                    // Miniatura só no celular, onde não existe hover
                    // eslint-disable-next-line @next/next/no-img-element
                    <img className="pj-thumb" src={p.image} alt="" loading="lazy" />
                  )}
                </a>
              </li>
            );
          })}
        </ol>
      </div>

      <div ref={pv} className={`pj-preview ${hover ? "is-on" : ""}`} aria-hidden>
        {hover && <Preview p={hover} />}
      </div>
    </section>
  );
}
