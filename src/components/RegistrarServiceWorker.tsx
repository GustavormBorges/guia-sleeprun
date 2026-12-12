"use client";

import { useEffect } from "react";

/** Registra o service worker (só no site publicado) para o uso offline e a instalação como app. */
export function RegistrarServiceWorker() {
  useEffect(() => {
    if (process.env.NODE_ENV !== "production" || !("serviceWorker" in navigator)) return;
    const base = process.env.NEXT_PUBLIC_BASE_PATH ?? "";
    navigator.serviceWorker.register(`${base}/sw.js`, { scope: `${base}/` }).catch(() => {
      // Sem service worker o site continua funcionando, só não fica disponível offline.
    });
  }, []);
  return null;
}
