"use client";

import { sections, services, site, team, waLink } from "@/lib/data";
import { scrollToId } from "./SmoothScroll";
import { Notch } from "./SectionHead";
import Scramble from "./Scramble";
import AsciiMark from "./AsciiMark";

export default function Footer() {
  const cols = [
    {
      h: "navegar",
      items: sections
        .filter((s) => s.id !== "manifesto")
        .map((s) => ({ label: s.label, onClick: () => scrollToId(s.id), href: `#${s.id}` })),
    },
    {
      h: "serviços",
      items: services.map((s) => ({ label: s.title, onClick: () => scrollToId("servicos"), href: "#servicos" })),
    },
    {
      h: "equipe",
      items: team.map((m) => ({ label: m.name, href: m.github, external: true })),
    },
    {
      h: "contato",
      items: [
        { label: "WhatsApp", href: waLink("Olá, Overcode! Vim pelo site."), external: true },
        { label: site.email, href: `mailto:${site.email}` },
      ],
    },
  ];

  return (
    <footer className="footer" data-inspect="footer">
      <Notch n="EOF" file="exit 0" />
      <div className="wrap ft-cta">
        <div className="ft-cta-text">
          <p className="mono muted">$ overcode --proximo-passo</p>
          <h2 className="display ft-title">
            <Scramble text="Seu próximo deploy" trigger="view" duration={900} />
            <br />
            <Scramble text="começa com um" trigger="view" duration={900} />{" "}
            <span className="accent">
              <Scramble text="oi." trigger="view" duration={1100} />
            </span>
          </h2>
          <p className="muted ft-sub">Sites, sistemas, apps, agentes de IA e segurança, feitos do zero em Parnaíba.</p>
          <a className="btn btn--accent" href={waLink("Olá, Overcode! Vim pelo site.")} target="_blank" rel="noreferrer">
            <span className="roll" data-alt="manda um oi ↗">
              <span>chamar no whatsapp ↗</span>
            </span>
          </a>
          <p className="mono muted ft-phone">{site.whatsappLabel}</p>
        </div>
        <AsciiMark />
      </div>

      <div className="wrap ft-cols">
        <div className="ft-brand mono">
          <p>overcode.corp</p>
          <p className="muted">engenharia de software</p>
          <p className="muted">{site.city}</p>
        </div>
        {cols.map((c) => (
          <div key={c.h} className="ft-col">
            <p className="mono ft-h">{c.h}</p>
            {c.items.map((it) => (
              <a
                key={it.label}
                href={it.href}
                target={"external" in it && it.external ? "_blank" : undefined}
                rel={"external" in it && it.external ? "noreferrer" : undefined}
                onClick={
                  "onClick" in it && it.onClick
                    ? (e) => {
                        e.preventDefault();
                        it.onClick!();
                      }
                    : undefined
                }
              >
                <Scramble text={it.label} />
              </a>
            ))}
          </div>
        ))}
      </div>

      <div className="ft-word" aria-hidden>
        <span data-text="overcode">overcode</span>
      </div>

      <div className="wrap ft-bottom mono">
        <span className="ft-pending">
          <span className="ft-blocks" aria-hidden>
            {Array.from({ length: 14 }, (_, i) => (
              <i key={i} style={{ animationDelay: `${i * 90}ms` }} />
            ))}
          </span>
          deploy pendente: o seu
        </span>
        <span>© {new Date().getFullYear()} Overcode · process exited with code 0</span>
      </div>
    </footer>
  );
}
