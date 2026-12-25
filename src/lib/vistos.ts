// Partidas que a pessoa marcou como vistas, guardadas só no navegador dela (localStorage).
// Sem login e sem servidor: para levar a outro aparelho existe o código de transferência.

import type { OrdemDosVideos } from "./ordemDosVideos";

const CHAVE = "guia-partidas-vistas";
/** Formato antigo: ids de vídeos inteiros. É convertido em partidas e apagado (ver `migrarVideos`). */
const CHAVE_DE_VIDEOS = "guia-vistos";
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

/** Id da partida no Chess.com (o link inteiro, se o formato mudar). */
export const chaveDaPartida = (link: string) =>
  /\/game\/\w+\/(\d+)/.exec(link)?.[1] ?? link;

/** As partidas dos vídeos dados. */
export const partidasDosVideos = (o: OrdemDosVideos, videos: ReadonlySet<string>) =>
  o.temporadas.flatMap((t) =>
    t.videos.flatMap((v) => (videos.has(v[0]) ? v[3] : [])),
  );

let migrando = false;

/** Quem marcou vídeos inteiros antes continua com todas as partidas deles marcadas. */
export function migrarVideos() {
  let antigos: string | null = null;
  try {
    antigos = localStorage.getItem(CHAVE_DE_VIDEOS);
  } catch {
    return;
  }
  // Cada carimbo na tela chama esta função: converte uma vez só.
  if (!antigos || migrando) return;
  migrando = true;
  carregarOrdem()
    .then((o) => {
      const videos = new Set(JSON.parse(antigos) as string[]);
      trazerVistos(partidasDosVideos(o, videos), "juntar");
      // Só apaga o antigo se o novo foi mesmo gravado.
      if (localStorage.getItem(CHAVE) !== null)
        localStorage.removeItem(CHAVE_DE_VIDEOS);
    })
    .catch(() => (migrando = false)); // sem rede: tenta de novo depois
}

/** Traz partidas vistas de outro aparelho: junta com os daqui ou troca tudo. */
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

/** Os ids das partidas na ordem do código de transferência: as que entraram depois vão no fim. */
export function idsEmOrdem(o: OrdemDosVideos): string[] {
  const ids = o.temporadas.flatMap((t) => t.videos.flatMap((v) => v[3]));
  // Um videos.json guardado pelo app antes de `novas` existir vem sem o campo.
  const novas = o.novas ?? [];
  return [...ids.filter((id) => !novas.includes(id)), ...novas];
}

/** Id de 11 caracteres de um link do YouTube (versão sem dependências do servidor). */
export function idDoLink(link: string): string | null {
  return /[?&]v=([\w-]{11})(?:[&#]|$)/.exec(link)?.[1] ?? null;
}
