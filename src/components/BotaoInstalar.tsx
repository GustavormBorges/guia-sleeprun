"use client";

import { useEffect, useState } from "react";

type EventoDeInstalacao = Event & { prompt: () => Promise<void> };

/** Mostra "Instalar como app" quando o navegador oferece a instalação (Chrome, Edge, Android). */
export function BotaoInstalar() {
  const [evento, setEvento] = useState<EventoDeInstalacao | null>(null);

  useEffect(() => {
    const aoOferecer = (e: Event) => {
      e.preventDefault();
      setEvento(e as EventoDeInstalacao);
    };
    const aoInstalar = () => setEvento(null);
    window.addEventListener("beforeinstallprompt", aoOferecer);
    window.addEventListener("appinstalled", aoInstalar);
    return () => {
      window.removeEventListener("beforeinstallprompt", aoOferecer);
      window.removeEventListener("appinstalled", aoInstalar);
    };
  }, []);

  if (!evento) return null;
  return (
    <button
      type="button"
      onClick={() => {
        void evento.prompt().then(() => setEvento(null));
      }}
      className="rounded-sm border border-suave/60 min-h-11 px-4 font-mono text-xs text-foreground hover:border-destaque"
    >
      Instalar como app
    </button>
  );
}
