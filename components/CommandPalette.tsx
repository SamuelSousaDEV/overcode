"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { sections, site, team, waLink } from "@/lib/data";
import { scrollToId } from "./SmoothScroll";

type Item = { group: string; label: string; hint?: string; run: () => void };

export default function CommandPalette() {
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState("");
  const [sel, setSel] = useState(0);
  const [toast, setToast] = useState("");
  const input = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLUListElement>(null);

  const flash = (t: string) => {
    setToast(t);
    window.setTimeout(() => setToast(""), 1800);
  };

  const items: Item[] = useMemo(
    () => [
      ...sections.map((s) => ({ group: "ir para", label: s.label, hint: s.file, run: () => scrollToId(s.id) })),
      {
        group: "ações",
        label: "Inspecionar elementos",
        hint: "I",
        run: () => window.dispatchEvent(new Event("overcode:inspect-toggle")),
      },
      {
        group: "ações",
        label: "Começar um briefing",
        hint: "contato.sh",
        run: () => scrollToId("contato"),
      },
      {
        group: "ações",
        label: "Copiar o e-mail",
        hint: site.email,
        run: async () => {
          try {
            await navigator.clipboard.writeText(site.email);
            flash("e-mail copiado ✓");
          } catch {
            flash(site.email);
          }
        },
      },
      {
        group: "ações",
        label: "Chamar no WhatsApp",
        hint: "abre em nova aba",
        run: () => window.open(waLink("Olá, Overcode! Vim pelo site."), "_blank", "noopener"),
      },
      {
        group: "ações",
        label: "Abrir o protetor de tela",
        hint: "sleep()",
        run: () => window.dispatchEvent(new Event("overcode:screensaver")),
      },
      {
        group: "ações",
        label: "Rever a abertura",
        hint: "loader",
        run: () => {
          sessionStorage.removeItem("oc-booted");
          location.reload();
        },
      },
      ...team.map((m) => ({
        group: "equipe",
        label: `GitHub de ${m.name.split(" ")[0]}`,
        hint: `@${m.handle}`,
        run: () => window.open(m.github, "_blank", "noopener"),
      })),
    ],
    []
  );

  const filtered = useMemo(() => {
    const t = q.trim().toLowerCase().replace(/^>\s*/, "");
    if (!t) return items;
    return items.filter((i) => `${i.label} ${i.hint ?? ""} ${i.group}`.toLowerCase().includes(t));
  }, [q, items]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setOpen((v) => !v);
      }
      if (e.key === "Escape") setOpen(false);
    };
    const onOpen = () => setOpen(true);
    window.addEventListener("keydown", onKey);
    window.addEventListener("overcode:palette", onOpen);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("overcode:palette", onOpen);
    };
  }, []);

  useEffect(() => {
    if (open) {
      setQ("");
      setSel(0);
      window.__lenis?.stop();
      window.setTimeout(() => input.current?.focus(), 20);
    } else {
      window.__lenis?.start();
    }
  }, [open]);

  useEffect(() => setSel(0), [q]);

  useEffect(() => {
    listRef.current?.querySelector(`[data-i="${sel}"]`)?.scrollIntoView({ block: "nearest" });
  }, [sel]);

  const run = (i: Item | undefined) => {
    if (!i) return;
    setOpen(false);
    window.setTimeout(() => i.run(), 60);
  };

  let lastGroup = "";

  return (
    <>
      {open && (
        <div className="cp-backdrop" onMouseDown={() => setOpen(false)}>
          <div
            className="cp mono"
            role="dialog"
            aria-modal="true"
            aria-label="Paleta de comandos"
            onMouseDown={(e) => e.stopPropagation()}
          >
            <div className="cp-input">
              <span className="accent-ink">&gt;</span>
              <input
                ref={input}
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="pra onde? o que fazer?"
                aria-label="Buscar comando"
                role="combobox"
                aria-expanded="true"
                aria-controls="cp-list"
                onKeyDown={(e) => {
                  if (e.key === "ArrowDown") {
                    e.preventDefault();
                    setSel((s) => Math.min(filtered.length - 1, s + 1));
                  }
                  if (e.key === "ArrowUp") {
                    e.preventDefault();
                    setSel((s) => Math.max(0, s - 1));
                  }
                  if (e.key === "Enter") {
                    e.preventDefault();
                    run(filtered[sel]);
                  }
                }}
              />
              <kbd>esc</kbd>
            </div>
            <ul className="cp-list" id="cp-list" role="listbox" ref={listRef} data-lenis-prevent>
              {filtered.length === 0 && <li className="cp-empty muted">nenhum comando encontrado</li>}
              {filtered.map((it, i) => {
                const head = it.group !== lastGroup ? it.group : null;
                lastGroup = it.group;
                return (
                  <li key={`${it.group}-${it.label}`}>
                    {head && <p className="cp-group">{head}</p>}
                    <button
                      data-i={i}
                      role="option"
                      aria-selected={i === sel}
                      className={`cp-item ${i === sel ? "is-sel" : ""}`}
                      onMouseEnter={() => setSel(i)}
                      onClick={() => run(it)}
                    >
                      <span>{it.label}</span>
                      {it.hint && <span className="cp-hint">{it.hint}</span>}
                    </button>
                  </li>
                );
              })}
            </ul>
            <div className="cp-foot">
              <span>↑↓ navegar</span>
              <span>↵ executar</span>
              <span>esc fechar</span>
            </div>
          </div>
        </div>
      )}
      {toast && <div className="toast mono">{toast}</div>}
    </>
  );
}
