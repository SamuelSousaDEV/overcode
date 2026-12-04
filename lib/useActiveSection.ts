"use client";

import { useSyncExternalStore } from "react";
import { sections } from "./data";

let current = "inicio";
const listeners = new Set<() => void>();
let observer: IntersectionObserver | null = null;

function start() {
  if (observer || typeof window === "undefined") return;
  observer = new IntersectionObserver(
    (entries) => {
      for (const e of entries) {
        if (e.isIntersecting && current !== e.target.id) {
          current = e.target.id;
          listeners.forEach((l) => l());
        }
      }
    },
    { rootMargin: "-45% 0px -54% 0px" }
  );
  const attach = () =>
    sections.forEach((s) => {
      const el = document.getElementById(s.id);
      if (el) observer!.observe(el);
    });
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", attach);
  else attach();
}

function subscribe(cb: () => void) {
  start();
  listeners.add(cb);
  return () => listeners.delete(cb);
}

export function useActiveSection() {
  return useSyncExternalStore(
    subscribe,
    () => current,
    () => "inicio"
  );
}
