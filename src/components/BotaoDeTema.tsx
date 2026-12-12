"use client";

import { useSyncExternalStore } from "react";

type Tema = "claro" | "escuro";

const EVENTO = "mudou-tema";
const CHAVE = "tema-guia-sleeprun";

function assinar(aviso: () => void) {
  window.addEventListener(EVENTO, aviso);
  return () => window.removeEventListener(EVENTO, aviso);
}

/** O script do <head> já pôs data-tema no <html> antes da primeira pintura; aqui só lemos. */
function temaAtual(): Tema {
  return document.documentElement.dataset.tema === "claro" ? "claro" : "escuro";
}

/** Alterna entre tema claro e escuro e lembra a escolha neste navegador. */
export function BotaoDeTema() {
  const tema = useSyncExternalStore(assinar, temaAtual, () => "escuro" as Tema);
  const proximo: Tema = tema === "claro" ? "escuro" : "claro";

  function alternar() {
    document.documentElement.dataset.tema = proximo;
    try {
      localStorage.setItem(CHAVE, proximo);
    } catch {
      // Sem armazenamento (modo privado, por exemplo): o tema vale só até recarregar.
    }
    window.dispatchEvent(new Event(EVENTO));
  }

  return (
    <button
      type="button"
      onClick={alternar}
      aria-label={`Mudar para o tema ${proximo}`}
      title={`Tema ${proximo}`}
      className="flex h-8 w-8 items-center justify-center rounded-lg border border-borda text-suave hover:border-destaque hover:text-foreground"
    >
      {tema === "claro" ? (
        <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" fill="currentColor">
          <path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z" />
        </svg>
      ) : (
        <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
          <circle cx="12" cy="12" r="4" />
          <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
        </svg>
      )}
    </button>
  );
}
