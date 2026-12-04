"use client";

import { sections, services, site, team, waLink } from "@/lib/data";
import { scrollToId } from "./SmoothScroll";
import { Mark } from "./Logo";

export default function Footer() {
  return (
    <footer className="footer" data-inspect="footer">
      <div className="wrap">
        <div className="ft-cta">
          <p className="mono muted">$ overcode --next</p>
          <h2 className="display ft-title">
            Seu próximo deploy
            <br />
            começa com um <span className="accent">oi.</span>
          </h2>
          <a className="btn btn--accent" href={waLink("Olá, Overcode! Vim pelo site.")} target="_blank" rel="noreferrer">
            chamar no whatsapp ↗
          </a>
        </div>

        <div className="ft-cols">
          <div>
            <p className="mono ft-h">navegar</p>
            {sections
              .filter((s) => s.id !== "manifesto")
              .map((s) => (
                <a
                  key={s.id}
                  href={`#${s.id}`}
                  onClick={(e) => {
                    e.preventDefault();
                    scrollToId(s.id);
                  }}
                >
                  {s.label}
                </a>
              ))}
          </div>
          <div>
            <p className="mono ft-h">serviços</p>
            {services.map((s) => (
              <a
                key={s.code}
                href="#servicos"
                onClick={(e) => {
                  e.preventDefault();
                  scrollToId("servicos");
                }}
              >
                {s.title}
              </a>
            ))}
          </div>
          <div>
            <p className="mono ft-h">equipe</p>
            {team.map((m) => (
              <a key={m.id} href={m.github} target="_blank" rel="noreferrer">
                {m.name}
              </a>
            ))}
          </div>
          <div>
            <p className="mono ft-h">contato</p>
            <a href={waLink()} target="_blank" rel="noreferrer">
              WhatsApp
            </a>
            <a href={`mailto:${site.email}`}>{site.email}</a>
            <span className="muted">{site.city}</span>
          </div>
        </div>
      </div>

      <div className="ft-word" aria-hidden>
        <Mark size={0} className="ft-mark" />
        <span>overcode</span>
      </div>

      <div className="wrap ft-bottom mono">
        <span>© {new Date().getFullYear()} Overcode · {site.city}</span>
        <span className="muted">process exited with code 0</span>
      </div>
    </footer>
  );
}
