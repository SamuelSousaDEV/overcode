"use client";

import { useEffect, useRef, useState } from "react";
import { Mark } from "./Logo";
import { projects, sections, services, site, waLink } from "@/lib/data";
import { useActiveSection } from "@/lib/useActiveSection";
import { scrollToId } from "./SmoothScroll";
import Scramble from "./Scramble";

const LEFT = [
  { id: "servicos", label: "Serviços" },
  { id: "projetos", label: "Projetos" },
];
const RIGHT = [
  { id: "equipe", label: "Equipe" },
  { id: "contato", label: "Contato" },
];

// Seções claras: a "notch" da navbar inverte de cor sobre elas
const LIGHT = ["manifesto", "projetos", "intro-1"];

function useClock() {
  const [t, setT] = useState("--:--:--");
  useEffect(() => {
    const fmt = new Intl.DateTimeFormat("pt-BR", {
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      timeZone: "America/Fortaleza",
    });
    const tick = () => setT(fmt.format(new Date()));
    tick();
    const id = window.setInterval(tick, 1000);
    return () => clearInterval(id);
  }, []);
  return t;
}

export default function Nav() {
  const active = useActiveSection();
  const file = sections.find((s) => s.id === active)?.file ?? "inicio.tsx";
  const [open, setOpen] = useState(false);
  const [onLight, setOnLight] = useState(false);
  const clock = useClock();
  const headerRef = useRef<HTMLElement>(null);
  const closeT = useRef<number | undefined>(undefined);
  const canHover = () => matchMedia("(hover: hover) and (pointer: fine)").matches;
  const hoverOpen = () => {
    if (!canHover()) return;
    window.clearTimeout(closeT.current);
    setOpen(true);
  };
  const hoverClose = () => {
    if (!canHover()) return;
    window.clearTimeout(closeT.current);
    closeT.current = window.setTimeout(() => setOpen(false), 220);
  };

  // Descobre qual seção está atrás da navbar
  useEffect(() => {
    const check = () => {
      let light = false;
      for (const id of LIGHT) {
        const el = document.getElementById(id);
        if (!el) continue;
        const r = el.getBoundingClientRect();
        if (r.top <= 40 && r.bottom >= 40) light = true;
      }
      setOnLight(light);
    };
    check();
    window.addEventListener("scroll", check, { passive: true });
    return () => window.removeEventListener("scroll", check);
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    const onDoc = (e: MouseEvent) => {
      if (open && headerRef.current && !headerRef.current.contains(e.target as Node)) setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    document.addEventListener("mousedown", onDoc);
    return () => {
      window.removeEventListener("keydown", onKey);
      document.removeEventListener("mousedown", onDoc);
    };
  }, [open]);

  const go = (id: string) => {
    setOpen(false);
    scrollToId(id);
  };

  const link = (l: { id: string; label: string }) => (
    <li key={l.id}>
      <a
        href={`#${l.id}`}
        className={active === l.id ? "is-active" : ""}
        onClick={(e) => {
          e.preventDefault();
          go(l.id);
        }}
      >
        <Scramble text={l.label} />
      </a>
    </li>
  );

  return (
    <header ref={headerRef} className={`nb ${open ? "is-open" : ""} ${onLight ? "on-light" : ""}`}>
      <div className="nb-crumb mono" aria-hidden>
        <span>overcode</span>
        <span className="nb-sep">/</span>
        <span>src</span>
        <span className="nb-sep">/</span>
        <b>{file}</b>
        <span className="nb-live">● ao vivo</span>
      </div>

      <nav className="nb-notch" aria-label="Navegação principal" onPointerLeave={hoverClose} onPointerEnter={() => window.clearTimeout(closeT.current)}>
        <i className="nb-corner nb-corner--l" aria-hidden />
        <div className="nb-center" onPointerEnter={hoverOpen}>
          <div className="nb-bar">
            <ul className="nb-links nb-links--l">{LEFT.map(link)}</ul>
            <a
              href="#inicio"
              className="nb-logo"
              aria-label="Overcode, voltar ao início"
              onClick={(e) => {
                e.preventDefault();
                go("inicio");
              }}
            >
              <Mark size={22} />
              <span>overcode</span>
            </a>
            <ul className="nb-links nb-links--r">{RIGHT.map(link)}</ul>
            <button
              className="nb-grid"
              data-snap={open ? "fechar ✕" : "menu ⁘"}
              aria-expanded={open}
              aria-controls="nb-panel"
              aria-label={open ? "Fechar menu" : "Abrir menu"}
              onClick={() => setOpen((v) => !v)}
            >
              <span className="nb-dots" aria-hidden>
                {Array.from({ length: 9 }, (_, i) => (
                  <i key={i} className={`d${i}`} />
                ))}
              </span>
            </button>
          </div>

          <div id="nb-panel" className="nb-panel" aria-hidden={!open}>
            <div className="nb-panel-inner">
              <div className="nb-panel-head mono">
                <span>
                  <span className="accent">contato.sh</span> · iniciar projeto
                </span>
                <span>Parnaíba · {clock}</span>
              </div>
              <ol className="nb-mlinks">
                {[{ id: "inicio", label: "Início" }, ...LEFT, ...RIGHT].map((l, i) => (
                  <li key={l.id}>
                    <a
                      href={`#${l.id}`}
                      tabIndex={open ? 0 : -1}
                      onClick={(e) => {
                        e.preventDefault();
                        go(l.id);
                      }}
                    >
                      <span className="mono">0{i + 1}</span>
                      {l.label}
                    </a>
                  </li>
                ))}
              </ol>
              <div className="nb-cols">
                <div>
                  <p className="nb-h mono">serviços</p>
                  {services.map((s) => (
                    <a
                      key={s.code}
                      href="#servicos"
                      tabIndex={open ? 0 : -1}
                      className="nb-row"
                      onClick={(e) => {
                        e.preventDefault();
                        go("servicos");
                      }}
                    >
                      <span className="mono nb-code">{s.code.toUpperCase()}</span>
                      <Scramble text={s.title} />
                    </a>
                  ))}
                </div>
                <div>
                  <p className="nb-h mono">projetos no ar</p>
                  {projects.slice(0, 4).map((p) => (
                    <a key={p.slug} href={p.href} target="_blank" rel="noreferrer" tabIndex={open ? 0 : -1} className="nb-row nb-row--split">
                      <Scramble text={p.name} />
                      <span className="mono nb-meta">{p.kind}</span>
                    </a>
                  ))}
                  <a
                    href="#projetos"
                    tabIndex={open ? 0 : -1}
                    className="nb-more mono"
                    onClick={(e) => {
                      e.preventDefault();
                      go("projetos");
                    }}
                  >
                    ver os {projects.length} projetos →
                  </a>
                </div>
                <div>
                  <p className="nb-h mono">fale com a gente</p>
                  <a
                    href="#contato"
                    tabIndex={open ? 0 : -1}
                    className="nb-row nb-row--split"
                    onClick={(e) => {
                      e.preventDefault();
                      go("contato");
                    }}
                  >
                    <Scramble text="Montar um briefing" />
                    <span className="mono nb-meta">4 passos</span>
                  </a>
                  <a href={waLink("Olá, Overcode! Vim pelo site.")} target="_blank" rel="noreferrer" tabIndex={open ? 0 : -1} className="nb-row nb-row--split">
                    <Scramble text="WhatsApp" />
                    <span className="mono nb-meta">{site.whatsappLabel}</span>
                  </a>
                  <a href={`mailto:${site.email}`} tabIndex={open ? 0 : -1} className="nb-row nb-row--split">
                    <Scramble text="E-mail" />
                    <span className="mono nb-meta">{site.email}</span>
                  </a>
                  <p className="nb-tip mono">
                    <kbd>Ctrl</kbd> <kbd>K</kbd> abre a paleta de comandos
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
        <i className="nb-corner nb-corner--r" aria-hidden />
      </nav>

      <div className="nb-side" data-snap-box>
        <i className="nb-side-corner" aria-hidden />
        <a
          href="#contato"
          className="nb-cta"
          onClick={(e) => {
            e.preventDefault();
            go("contato");
          }}
        >
          <span className="nb-cta-dot" aria-hidden />
          <span className="roll" data-alt="bora codar">
            <span>Iniciar projeto</span>
          </span>
          <span aria-hidden>↗</span>
        </a>
      </div>
    </header>
  );
}
