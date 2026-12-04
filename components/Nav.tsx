"use client";

import { useEffect, useState } from "react";
import { Logo } from "./Logo";
import { sections, site, team, waLink } from "@/lib/data";
import { useActiveSection } from "@/lib/useActiveSection";
import { scrollToId } from "./SmoothScroll";

const tabs = sections.filter((s) => s.id !== "manifesto");

export default function Nav() {
  const active = useActiveSection();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    document.documentElement.classList.toggle("menu-open", open);
    if (open) window.__lenis?.stop();
    else window.__lenis?.start();
  }, [open]);

  const go = (id: string) => {
    setOpen(false);
    window.setTimeout(() => scrollToId(id), open ? 250 : 0);
  };

  return (
    <>
      <header className="nav">
        <a
          href="#inicio"
          className="nav-brand"
          aria-label="Overcode, voltar ao início"
          onClick={(e) => {
            e.preventDefault();
            go("inicio");
          }}
        >
          <Logo />
        </a>

        <nav className="nav-tabs mono" aria-label="Seções">
          {tabs.map((s) => (
            <a
              key={s.id}
              href={`#${s.id}`}
              className={`nav-tab ${active === s.id || (s.id === "inicio" && active === "manifesto") ? "is-active" : ""}`}
              onClick={(e) => {
                e.preventDefault();
                go(s.id);
              }}
            >
              <span className={`nav-dot nav-dot--${s.file.split(".")[1]}`} />
              {s.file}
            </a>
          ))}
        </nav>

        <div className="nav-actions">
          <button
            className="nav-k mono"
            onClick={() => window.dispatchEvent(new Event("overcode:palette"))}
            aria-label="Abrir a paleta de comandos"
          >
            ⌘K
          </button>
          <a
            href="#contato"
            className="btn btn--accent nav-cta"
            onClick={(e) => {
              e.preventDefault();
              go("contato");
            }}
          >
            iniciar projeto <span aria-hidden>→</span>
          </a>
          <button
            className="nav-burger mono"
            aria-expanded={open}
            aria-controls="mobile-menu"
            onClick={() => setOpen((v) => !v)}
          >
            {open ? "fechar" : "menu"}
          </button>
        </div>
      </header>

      <div id="mobile-menu" className={`mmenu ${open ? "is-open" : ""}`} aria-hidden={!open}>
        <ol className="mmenu-list">
          {tabs.map((s, i) => (
            <li key={s.id} style={{ transitionDelay: open ? `${80 + i * 45}ms` : "0ms" }}>
              <a
                href={`#${s.id}`}
                tabIndex={open ? 0 : -1}
                onClick={(e) => {
                  e.preventDefault();
                  go(s.id);
                }}
              >
                <span className="mono mmenu-n">0{i + 1}</span>
                {s.label}
              </a>
            </li>
          ))}
        </ol>
        <div className="mmenu-foot mono">
          <a href={waLink()} target="_blank" rel="noreferrer" tabIndex={open ? 0 : -1}>
            whatsapp ↗
          </a>
          <a href={`mailto:${site.email}`} tabIndex={open ? 0 : -1}>
            {site.email}
          </a>
          <span className="muted">
            {team.length} devs · {site.city}
          </span>
        </div>
      </div>
    </>
  );
}
