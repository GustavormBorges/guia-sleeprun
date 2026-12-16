// Vídeos que a pessoa marcou como vistos, guardados só no navegador dela (localStorage).
// Sem login e sem servidor: para levar a outro aparelho existe o código de transferência.

import type { OrdemDosVideos } from "./ordemDosVideos";

const CHAVE = "guia-vistos";
const BASE = process.env.NEXT_PUBLIC_BASE_PATH ?? "";
const VAZIO: ReadonlySet<string> = new Set();

let atual: ReadonlySet<string> | null = null;
const ouvintes = new Set<() => void>();

function ler(): ReadonlySet<string> {
  try {
    const texto = localStorage.getItem(CHAVE);
    return new Set(texto ? (JSON.parse(texto) as string[]) : []);
  } catch {
    return new Set();
  }
}

function gravar(novo: Set<string>) {
  atual = novo;
  try {
    localStorage.setItem(CHAVE, JSON.stringify([...novo]));
  } catch {
    // Sem armazenamento (modo privado, cota cheia): vale só até fechar a página.
  }
  for (const f of ouvintes) f();
}

/** Para useSyncExternalStore: avisa quando muda (inclusive em outra aba). */
export function aoMudarVistos(f: () => void) {
  ouvintes.add(f);
  const deOutraAba = (e: StorageEvent) => {
    if (e.key !== CHAVE) return;
    atual = ler();
    f();
  };
  window.addEventListener("storage", deOutraAba);
  return () => {
    ouvintes.delete(f);
    window.removeEventListener("storage", deOutraAba);
  };
}

export function vistosAgora(): ReadonlySet<string> {
  if (atual === null) atual = ler();
  return atual;
}

/** No HTML estático ninguém viu nada ainda. */
export const vistosNoServidor = () => VAZIO;

export function alternarVisto(id: string) {
  const novo = new Set(vistosAgora());
  if (novo.has(id)) novo.delete(id);
  else novo.add(id);
  gravar(novo);
}

/** Traz vídeos vistos de outro aparelho: junta com os daqui ou troca tudo. */
export function trazerVistos(
  ids: Iterable<string>,
  modo: "juntar" | "substituir",
) {
  const novo = modo === "juntar" ? new Set(vistosAgora()) : new Set<string>();
  for (const id of ids) novo.add(id);
  gravar(novo);
}

let ordem: Promise<OrdemDosVideos> | null = null;

/** Lista fixa dos vídeos (public `videos.json`), buscada uma vez por visita. */
export function carregarOrdem(): Promise<OrdemDosVideos> {
  ordem ??= fetch(`${BASE}/videos.json`).then((r) => {
    if (!r.ok) throw new Error(String(r.status));
    return r.json() as Promise<OrdemDosVideos>;
  });
  ordem.catch(() => (ordem = null));
  return ordem;
}

/** Os ids em ordem, de todas as temporadas. */
export const idsEmOrdem = (o: OrdemDosVideos) =>
  o.temporadas.flatMap((t) => t.videos.map((v) => v[0]));

/** Id de 11 caracteres de um link do YouTube (versão sem dependências do servidor). */
export function idDoLink(link: string): string | null {
  return /[?&]v=([\w-]{11})(?:[&#]|$)/.exec(link)?.[1] ?? null;
}
