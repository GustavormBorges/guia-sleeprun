// Partidas que a pessoa quer rever, guardadas só neste navegador. Numa chave própria: o "Visto" (vistos.ts) não muda
// de formato e quem já marcou partidas não perde nada.

export const MOTIVOS = { confuso: "Fiquei confuso", rever: "Quero rever" } as const;
export type Motivo = keyof typeof MOTIVOS;
/** Id da partida no Chess.com e o motivo, na ordem em que entraram. */
export type Revisao = ReadonlyMap<string, Motivo>;

const CHAVE = "guia-revisao";
const VAZIA: Revisao = new Map();
let atual: Revisao | null = null;
const ouvintes = new Set<() => void>();

/** O que está guardado (pares [id, motivo]); o que vier estragado é ignorado. */
export function lerRevisao(guardado: string | null): Revisao {
  try {
    const pares: unknown = JSON.parse(guardado ?? "[]");
    if (!Array.isArray(pares)) return VAZIA;
    return new Map(
      pares.filter((p): p is [string, Motivo] => Array.isArray(p) && typeof p[0] === "string" && Object.hasOwn(MOTIVOS, String(p[1]))),
    );
  } catch {
    return VAZIA;
  }
}

function doNavegador(): Revisao {
  try {
    return lerRevisao(localStorage.getItem(CHAVE));
  } catch {
    return VAZIA;
  }
}

/** Para useSyncExternalStore: avisa quando muda (inclusive em outra aba). */
export function aoMudarRevisao(f: () => void) {
  ouvintes.add(f);
  const deOutraAba = (e: StorageEvent) => {
    // `key` nula: o navegador limpou tudo.
    if (e.key !== CHAVE && e.key !== null) return;
    atual = doNavegador();
    f();
  };
  window.addEventListener("storage", deOutraAba);
  return () => {
    ouvintes.delete(f);
    window.removeEventListener("storage", deOutraAba);
  };
}

export const revisaoAgora = () => (atual ??= doNavegador());
export const revisaoNoServidor = () => VAZIA;

/** Põe na fila com o motivo dado, troca o motivo ou, com null, tira da fila. */
export function marcarRevisao(id: string, motivo: Motivo | null) {
  const nova = new Map(revisaoAgora());
  if (motivo) nova.set(id, motivo);
  else nova.delete(id);
  atual = nova;
  try {
    localStorage.setItem(CHAVE, JSON.stringify([...nova]));
  } catch {
    // Sem armazenamento (modo privado, cota cheia): vale só até fechar a página.
  }
  for (const f of ouvintes) f();
}
