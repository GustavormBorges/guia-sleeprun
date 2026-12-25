"use client";

import { useSyncExternalStore } from "react";

const CHAVE = "guia-sem-resultado";
const AVISO = "guia-resultados";

/** Roda antes de a página aparecer, para o placar não piscar na tela de quem pediu para esconder. */
export const SCRIPT_DOS_RESULTADOS = `try{if(localStorage.getItem("${CHAVE}"))document.documentElement.dataset.semResultado="1"}catch{}`;

const escondidos = () => document.documentElement.dataset.semResultado === "1";

function alternar() {
  const esconder = !escondidos();
  if (esconder) document.documentElement.dataset.semResultado = "1";
  else delete document.documentElement.dataset.semResultado;
  try {
    if (esconder) localStorage.setItem(CHAVE, "1");
    else localStorage.removeItem(CHAVE);
  } catch {
    // Sem armazenamento: vale só nesta visita.
  }
  window.dispatchEvent(new Event(AVISO));
}

function aoMudar(f: () => void) {
  window.addEventListener(AVISO, f);
  return () => window.removeEventListener(AVISO, f);
}

/** Esconde placares e aproveitamento no site todo (tudo que leva `data-resultado`; ver globals.css). */
export function BotaoDosResultados({ className = "" }: { className?: string }) {
  const sem = useSyncExternalStore(aoMudar, escondidos, () => false);
  return (
    <button type="button" onClick={alternar} className={`inline-flex min-h-11 cursor-pointer items-center hover:text-destaque ${className}`}>
      {sem ? "Mostrar resultados" : "Esconder resultados"}
    </button>
  );
}
