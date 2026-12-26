// O que "Minhas partidas" guarda, só neste navegador e só depois que a pessoa monta o curso: o nome, o resumo de até dois diagnósticos,
// o curso e as posições dos erros. "Visto" e "rever" continuam em vistos.ts e revisao.ts, os mesmos do site todo.

import type { Resumo } from "./antesEDepois";
import type { Curso } from "./cursoPessoal";
import { posicaoDoErro, type ErroGuardado } from "./errosParaRever";
import { NOME_DO_CONCEITO } from "./explicarErro";

const CHAVE = "guia-meu-curso";
const VERSAO = 1;

export type MeuCurso = {
  v: typeof VERSAO;
  /** Como o Chess.com o usa: minúsculo. Só se compara diagnóstico do mesmo nome. */
  nome: string;
  diagnosticos: Resumo[];
  curso: Curso;
  erros: ErroGuardado[];
};

const texto = (x: unknown): x is string => typeof x === "string";
const numero = (x: unknown): x is number => typeof x === "number" && Number.isFinite(x);
const lista = <T>(x: unknown, serve: (y: T) => boolean): x is T[] => Array.isArray(x) && x.every((y) => typeof y === "object" && y !== null && serve(y as T));

const cursoServe = (c: Curso | undefined) =>
  !!c && numero(c.em) && texto(c.titulo) && texto(c.base) && Array.isArray(c.depois) && c.depois.every(texto) &&
  lista<Curso["capitulos"][number]>(c.capitulos, (cap) => lista<(typeof cap.itens)[number]>(cap.itens, (i) => texto(i.id) && texto(i.motivo)));
const resumoServe = (r: Resumo) =>
  numero(r.em) && lista<Resumo["partidas"][number]>(r.partidas, (p) => texto(p.link) && numero(p.fim) && texto(p.familia) && texto(p.cor) && (p.conceitos === null || Array.isArray(p.conceitos))) && r.partidas.length > 0;
const erroServe = (e: ErroGuardado) =>
  texto(e?.id) && texto(e.link) && texto(e.abertura) && texto(e.jogados) && texto(e.melhor) && [e.fim, e.queda, e.acertos, e.volta, e.tentado].every(numero) &&
  Object.hasOwn(NOME_DO_CONCEITO, String(e.conceito?.tatica)) && posicaoDoErro(e) !== null;

/** Valor estragado ou de outra versão conta como nada; um erro estragado sai sozinho. */
export function lerMeuCurso(guardado: string | null): MeuCurso | null {
  try {
    const m = JSON.parse(guardado ?? "null") as MeuCurso | null;
    if (m?.v !== VERSAO || !texto(m.nome) || !cursoServe(m.curso) || !lista(m.diagnosticos, resumoServe) || !Array.isArray(m.erros)) return null;
    return { ...m, erros: m.erros.filter(erroServe) };
  } catch {
    return null;
  }
}

let atual: MeuCurso | null | undefined;
const ouvintes = new Set<() => void>();

function doNavegador(): MeuCurso | null {
  try {
    return lerMeuCurso(localStorage.getItem(CHAVE));
  } catch {
    return null;
  }
}

/** Para useSyncExternalStore: avisa quando muda (inclusive em outra aba). */
export function aoMudarMeuCurso(f: () => void) {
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

export const meuCursoAgora = () => (atual === undefined ? (atual = doNavegador()) : atual);
export const meuCursoNoServidor = () => null;

let gravou = true;
/** Falso sem armazenamento (modo privado, cota cheia): o curso vale só até fechar a página, e a tela avisa. */
export const ficouGravado = () => gravou;

export function guardarMeuCurso(m: MeuCurso) {
  atual = m;
  try {
    localStorage.setItem(CHAVE, JSON.stringify(m));
    gravou = true;
  } catch {
    gravou = false;
  }
  for (const f of ouvintes) f();
}

/** Troca um erro pelo dele mesmo com o andamento novo. */
export function guardarErro(erro: ErroGuardado) {
  const m = meuCursoAgora();
  if (m) guardarMeuCurso({ ...m, erros: m.erros.map((e) => (e.id === erro.id ? erro : e)) });
}

export function apagarMeuCurso() {
  atual = null;
  try {
    localStorage.removeItem(CHAVE);
  } catch {
    // Sem armazenamento: não havia nada gravado.
  }
  for (const f of ouvintes) f();
}
