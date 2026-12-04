"use client";

import { useEffect, useState } from "react";
import { Mark } from "./Logo";

const LINES = [
  "instalando dependências",
  "compilando interface",
  "rodando testes de segurança",
  "publicando em produção",
];

declare global {
  interface Window {
    __ocReady?: boolean;
  }
}

function markReady() {
  window.__ocReady = true;
  window.dispatchEvent(new Event("overcode:ready"));
}

export default function Loader() {
  const [step, setStep] = useState(-1);
  const [phase, setPhase] = useState<"boot" | "mark" | "out" | "done">("boot");

  useEffect(() => {
    const booted = sessionStorage.getItem("oc-booted") === "1";
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (booted || reduce) {
      setPhase("done");
      markReady();
      return;
    }
    document.documentElement.classList.add("is-loading");
    const timers: number[] = [];
    LINES.forEach((_, i) => timers.push(window.setTimeout(() => setStep(i), 120 + i * 260)));
    timers.push(window.setTimeout(() => setPhase("mark"), 120 + LINES.length * 260));
    timers.push(window.setTimeout(() => finish(), 120 + LINES.length * 260 + 650));

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" || e.key === "Enter") finish();
    };
    window.addEventListener("keydown", onKey);

    function finish() {
      timers.forEach(clearTimeout);
      window.removeEventListener("keydown", onKey);
      sessionStorage.setItem("oc-booted", "1");
      setPhase("out");
      document.documentElement.classList.remove("is-loading");
      markReady();
      window.setTimeout(() => setPhase("done"), 700);
    }
    (window as unknown as { __ocSkip?: () => void }).__ocSkip = finish;

    return () => {
      timers.forEach(clearTimeout);
      window.removeEventListener("keydown", onKey);
    };
  }, []);

  if (phase === "done") return null;

  return (
    <div className={`loader loader--${phase}`} role="status" aria-label="Carregando o site da Overcode">
      <div className="loader-top mono">
        <span>overcode.vercel.app</span>
        <span>{step < 0 ? "0" : Math.round(((step + 1) / LINES.length) * 100)}%</span>
      </div>

      <div className="loader-term mono">
        <p className="loader-cmd">
          <span className="accent-ink">$</span> npx overcode deploy
        </p>
        {LINES.map((l, i) => (
          <p key={l} className={`loader-line ${i <= step ? "is-on" : ""}`}>
            <span className="loader-arrow">▸</span>
            <span className="loader-label">{l}</span>
            <span className="loader-dots" />
            <span className="loader-ok">{i < step || phase !== "boot" ? "ok" : i === step ? "…" : ""}</span>
          </p>
        ))}
        <div className={`loader-mark ${phase !== "boot" ? "is-on" : ""}`}>
          <Mark size={64} draw />
          <span className="loader-word">overcode</span>
        </div>
      </div>

      <button
        className="loader-skip mono"
        onClick={() => (window as unknown as { __ocSkip?: () => void }).__ocSkip?.()}
      >
        pular ↵
      </button>
    </div>
  );
}
