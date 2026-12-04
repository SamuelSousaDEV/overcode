"use client";

import { useMemo, useRef, useState } from "react";
import { site, waLink } from "@/lib/data";
import SectionHead from "./SectionHead";

type Q = { key: string; label: string; options: string[] };

const TYPES = [
  { id: "site", label: "site ou landing page" },
  { id: "sistema", label: "sistema ou API" },
  { id: "app", label: "app / PWA" },
  { id: "ia", label: "agente de IA / automação" },
  { id: "seg", label: "segurança / pentest" },
  { id: "outro", label: "ainda não sei" },
];

const SCOPE: Record<string, Q[]> = {
  site: [
    { key: "páginas", label: "quantas páginas, mais ou menos?", options: ["uma página só", "até 5", "6 ou mais"] },
    { key: "identidade", label: "já tem identidade visual?", options: ["completa", "só o logo", "ainda não"] },
  ],
  sistema: [
    { key: "usuários", label: "quem vai usar?", options: ["a equipe interna", "os clientes", "os dois"] },
    { key: "substitui", label: "vai substituir o quê?", options: ["planilhas", "outro sistema", "nada, é novo"] },
  ],
  app: [
    { key: "plataforma", label: "onde precisa rodar?", options: ["android", "iphone", "os dois"] },
    { key: "backend", label: "já existe um sistema por trás?", options: ["sim", "não", "não sei"] },
  ],
  ia: [
    { key: "canal", label: "onde o agente vai atender?", options: ["whatsapp", "instagram", "no site"] },
    { key: "função", label: "o que ele precisa fazer?", options: ["agendar", "tirar dúvidas", "vender / qualificar"] },
  ],
  seg: [
    { key: "alvo", label: "o que vamos testar?", options: ["site", "sistema ou API", "rede da empresa"] },
    { key: "incidente", label: "já teve algum incidente?", options: ["sim", "não", "não sei"] },
  ],
  outro: [],
};

const PRAZOS = ["pra ontem (menos de 1 mês)", "1 a 3 meses", "sem pressa"];

export default function Contact() {
  const [type, setType] = useState<string | null>(null);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [idea, setIdea] = useState("");
  const [prazo, setPrazo] = useState<string | null>(null);
  const [nome, setNome] = useState("");
  const [empresa, setEmpresa] = useState("");
  const [detalhe, setDetalhe] = useState("");
  const [done, setDone] = useState(false);
  const [copied, setCopied] = useState(false);
  const termRef = useRef<HTMLDivElement>(null);

  const scopeQs = type ? SCOPE[type] : [];
  const pendingScope = scopeQs.find((q) => !answers[q.key]);
  const scopeOk = type === "outro" ? idea.trim().length > 3 && answers["__idea"] === "ok" : !pendingScope;

  const step = !type ? 0 : !scopeOk ? 1 : !prazo ? 2 : !done ? 3 : 4;
  const typeLabel = TYPES.find((t) => t.id === type)?.label;

  const message = useMemo(() => {
    const lines = [
      `Olá, Overcode! Vim pelo site e quero começar um projeto.`,
      ``,
      `• Tipo: ${typeLabel ?? "-"}`,
      ...scopeQs.map((q) => `• ${q.key[0].toUpperCase() + q.key.slice(1)}: ${answers[q.key] ?? "-"}`),
      ...(type === "outro" ? [`• Ideia: ${idea.trim()}`] : []),
      `• Prazo: ${prazo ?? "-"}`,
      `• Nome: ${nome.trim()}${empresa.trim() ? ` (${empresa.trim()})` : ""}`,
      ...(detalhe.trim() ? [``, detalhe.trim()] : []),
    ];
    return lines.join("\n");
  }, [typeLabel, scopeQs, answers, type, idea, prazo, nome, empresa, detalhe]);

  const reset = () => {
    setType(null);
    setAnswers({});
    setIdea("");
    setPrazo(null);
    setDone(false);
  };

  const back = () => {
    if (step === 4) return setDone(false);
    if (step === 3) return setPrazo(null);
    if (step === 2) {
      if (type === "outro") return setAnswers({});
      const last = scopeQs[scopeQs.length - 1];
      return setAnswers((a) => {
        const n = { ...a };
        delete n[last.key];
        return n;
      });
    }
    if (step === 1) {
      const answered = scopeQs.filter((q) => answers[q.key]);
      if (answered.length) {
        const last = answered[answered.length - 1];
        return setAnswers((a) => {
          const n = { ...a };
          delete n[last.key];
          return n;
        });
      }
      return setType(null);
    }
  };

  const options = (opts: string[], pick: (v: string) => void) => (
    <div className="cl-opts">
      {opts.map((o, i) => (
        <button key={o} className="cl-opt" onClick={() => pick(o)}>
          <span className="cl-key">[{i + 1}]</span> {o}
        </button>
      ))}
    </div>
  );

  const onKeyDown = (e: React.KeyboardEvent) => {
    if ((e.target as HTMLElement).tagName === "INPUT" || (e.target as HTMLElement).tagName === "TEXTAREA") return;
    const n = Number(e.key);
    if (!n) return;
    const btn = termRef.current?.querySelectorAll<HTMLButtonElement>(".cl-opt")[n - 1];
    if (btn) {
      e.preventDefault();
      btn.click();
    }
  };

  return (
    <section id="contato" className="section section--dark contact" data-inspect="section#contato">
      <SectionHead n="05" file="contato.sh" label="contato" />
      <div className="wrap ct-grid">
        <div className="ct-left">
          <h2 className="display h2">
            Bora tirar o seu projeto <span className="accent">do papel?</span>
          </h2>
          <p className="lead muted">
            Responda quatro perguntas rápidas no terminal ao lado. No fim, o WhatsApp abre com o seu briefing já
            escrito, e a gente responde com os próximos passos.
          </p>

          <ol className="ct-steps mono">
            <li className={step >= 1 ? "is-done" : step === 0 ? "is-on" : ""}>
              <span>01</span> o que você precisa
            </li>
            <li className={step >= 2 ? "is-done" : step === 1 ? "is-on" : ""}>
              <span>02</span> escopo
            </li>
            <li className={step >= 3 ? "is-done" : step === 2 ? "is-on" : ""}>
              <span>03</span> prazo
            </li>
            <li className={step >= 4 ? "is-done" : step === 3 ? "is-on" : ""}>
              <span>04</span> contato
            </li>
          </ol>

          <div className="ct-direct">
            <p className="mono muted">canais diretos</p>
            <a href={waLink("Olá, Overcode! Vim pelo site.")} target="_blank" rel="noreferrer" className="ct-link">
              <span className="mono">whatsapp</span>
              <span>chamar agora ↗</span>
            </a>
            <a href={`mailto:${site.email}`} className="ct-link">
              <span className="mono">e-mail</span>
              <span>{site.email}</span>
            </a>
          </div>
        </div>

        <div className="window cl mono" ref={termRef} onKeyDown={onKeyDown}>
          <div className="window-bar">
            <span>contato.sh — briefing</span>
            <span className="muted">
              [{"■".repeat(Math.min(step, 4))}
              {"□".repeat(4 - Math.min(step, 4))}] {Math.min(step + 1, 4)}/4
            </span>
          </div>
          <div className="cl-body" aria-live="polite">
            <p>
              <span className="accent-ink">$</span> npx overcode novo-projeto
            </p>

            {/* 01 */}
            {type ? (
              <p className="cl-done">✓ tipo: {typeLabel}</p>
            ) : (
              <>
                <p className="cl-q">? o que você precisa?</p>
                {options(
                  TYPES.map((t) => t.label),
                  (v) => setType(TYPES.find((t) => t.label === v)!.id)
                )}
              </>
            )}

            {/* 02 */}
            {type &&
              type !== "outro" &&
              scopeQs.map((q) =>
                answers[q.key] ? (
                  <p key={q.key} className="cl-done">
                    ✓ {q.key}: {answers[q.key]}
                  </p>
                ) : q === pendingScope ? (
                  <div key={q.key}>
                    <p className="cl-q">? {q.label}</p>
                    {options(q.options, (v) => setAnswers((a) => ({ ...a, [q.key]: v })))}
                  </div>
                ) : null
              )}
            {type === "outro" &&
              (answers["__idea"] === "ok" ? (
                <p className="cl-done">✓ ideia: {idea.trim()}</p>
              ) : (
                <form
                  className="cl-form"
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (idea.trim().length > 3) setAnswers({ __idea: "ok" });
                  }}
                >
                  <label className="cl-q" htmlFor="cl-idea">
                    ? conta em poucas palavras o que você imagina
                  </label>
                  <textarea
                    id="cl-idea"
                    value={idea}
                    onChange={(e) => setIdea(e.target.value)}
                    rows={3}
                    placeholder="ex.: quero que meus clientes marquem horário sozinhos"
                  />
                  <button className="cl-enter" type="submit" disabled={idea.trim().length <= 3}>
                    continuar ↵
                  </button>
                </form>
              ))}

            {/* 03 */}
            {step >= 2 &&
              (prazo ? (
                <p className="cl-done">✓ prazo: {prazo}</p>
              ) : (
                <>
                  <p className="cl-q">? pra quando você precisa?</p>
                  {options(PRAZOS, setPrazo)}
                </>
              ))}

            {/* 04 */}
            {step === 3 && (
              <form
                className="cl-form"
                onSubmit={(e) => {
                  e.preventDefault();
                  if (nome.trim()) setDone(true);
                }}
              >
                <label className="cl-q" htmlFor="cl-nome">
                  ? seu nome
                </label>
                <input id="cl-nome" value={nome} onChange={(e) => setNome(e.target.value)} autoComplete="name" required />
                <label className="cl-q" htmlFor="cl-empresa">
                  ? empresa <span className="muted">(opcional)</span>
                </label>
                <input
                  id="cl-empresa"
                  value={empresa}
                  onChange={(e) => setEmpresa(e.target.value)}
                  autoComplete="organization"
                />
                <label className="cl-q" htmlFor="cl-detalhe">
                  ? algo mais que a gente precisa saber? <span className="muted">(opcional)</span>
                </label>
                <textarea id="cl-detalhe" value={detalhe} onChange={(e) => setDetalhe(e.target.value)} rows={3} />
                <button className="cl-enter" type="submit" disabled={!nome.trim()}>
                  gerar briefing ↵
                </button>
              </form>
            )}

            {step === 4 && (
              <>
                <p className="cl-done">✓ nome: {nome.trim()}</p>
                <p>
                  <span className="accent-ink">$</span> cat briefing.txt
                </p>
                <pre className="cl-brief">{message}</pre>
                <div className="cl-final">
                  <a className="btn btn--accent" href={waLink(message)} target="_blank" rel="noreferrer">
                    enviar pelo whatsapp ↗
                  </a>
                  <button
                    className="btn btn--ghost"
                    onClick={async () => {
                      try {
                        await navigator.clipboard.writeText(message);
                        setCopied(true);
                        window.setTimeout(() => setCopied(false), 1800);
                      } catch {
                        /* sem permissão de área de transferência */
                      }
                    }}
                  >
                    {copied ? "copiado ✓" : "copiar texto"}
                  </button>
                  <a className="btn btn--ghost" href={`mailto:${site.email}?subject=${encodeURIComponent("Novo projeto")}&body=${encodeURIComponent(message)}`}>
                    mandar por e-mail
                  </a>
                </div>
              </>
            )}

            {step > 0 && (
              <div className="cl-nav">
                <button onClick={back}>← voltar</button>
                <button onClick={reset}>recomeçar</button>
              </div>
            )}
            {step < 3 && <span className="caret caret--sm" aria-hidden />}
          </div>
        </div>
      </div>
    </section>
  );
}
