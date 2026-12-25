// O que a pessoa está estudando: o último recorte de abertura em que ela abriu um vídeo ou marcou uma
// partida. Fica só neste navegador, como as partidas vistas (vistos.ts).

import type { CorCurta } from "./busca";

export type Estudo = {
  /** Endereço do recorte: "/aberturas/siciliana/?sistema=alapin&c=b". */
  href: string;
  nome: string;
  cor: CorCurta | "";
  /** Ids das partidas do recorte, para a home contar sem baixar o índice. */
  partidas: string[];
};

const CHAVE = "guia-estudo";
let texto: string | null | undefined;
let atual: Estudo | null = null;

/** O que está guardado; valor estranho ou estragado conta como nada. */
export function lerEstudo(guardado: string | null): Estudo | null {
  try {
    const e = JSON.parse(guardado ?? "null") as Estudo | null;
    const valido = e && /^\/aberturas\/[a-z-]+\/(\?|$)/.test(e.href) && typeof e.nome === "string" && Array.isArray(e.partidas);
    return valido && e.partidas.length > 0 ? e : null;
  } catch {
    return null;
  }
}

export function guardarEstudo(e: Estudo) {
  try {
    localStorage.setItem(CHAVE, JSON.stringify(e));
  } catch {
    // Sem armazenamento: a home só não oferece continuar.
  }
}

/** Para useSyncExternalStore: o mesmo objeto enquanto o texto guardado não muda. */
export function estudoAgora(): Estudo | null {
  let agora: string | null = null;
  try {
    agora = localStorage.getItem(CHAVE);
  } catch {
    return null;
  }
  if (agora !== texto) {
    texto = agora;
    atual = lerEstudo(agora);
  }
  return atual;
}

export function aoMudarEstudo(f: () => void) {
  window.addEventListener("storage", f);
  return () => window.removeEventListener("storage", f);
}
