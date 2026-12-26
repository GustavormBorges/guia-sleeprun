import { readFileSync } from "node:fs";
import path from "node:path";
import type { EstatisticaDaFamilia, PartidaNoGuia } from "./indice";
import { linhasDaFamilia } from "./linhasDeAbertura";
import { lerPosicao, posicoesDosLances, type LinhaDeAbertura } from "./tabuleiro";
import { lancesEmPortugues } from "./traduzirAbertura";
import { idDaVariacao } from "./busca";
import { sistemaDaAbertura } from "./sistemas";
import { chaveDaPartida } from "./vistos";

/** Uma formação que o tabuleiro da abertura mostra. */
export type Formacao = Pick<LinhaDeAbertura, "nome" | "lances" | "movimentos"> & {
  /** "s:" + sistema, "v:" + variação ou "c:" + número da linha clássica. */
  id: string;
  /** Nome para o seletor, sem a abertura na frente quando não gera dúvida. */
  curto: string;
  /** O Krikor jogou mais de pretas no capítulo: o tabuleiro abre girado. A linha clássica não opina. */
  pretas?: boolean;
  /** "capitulo" e "variacao" vêm das partidas; "classica" é uma linha de `linhas-de-abertura.json`. */
  tipo: "capitulo" | "variacao" | "classica";
};

/** Como a formação foi escolhida (ver `escolherLinha`). */
export type Origem = "dominante" | "representativa" | "unica" | "curta";

const MINIMO = 14; // 7 lances completos
const MAXIMO = 24; // 12
const DE_UMA_PARTIDA = 16; // 8, quando a linha vem de uma partida só
/** Parte das partidas que precisa repetir a sequência para ela contar como dominante. */
const PARTE_DOMINANTE = 0.2;

type Lances = string[];

let memoria: Record<string, string> | null = null;

/** Os primeiros lances de uma partida ("Nf3:g1f3"), de `scripts/lances-das-partidas.py`. */
export function lancesDaPartida(linkPartida: string): Lances {
  memoria ??= JSON.parse(readFileSync(path.join(process.cwd(), "dados", "lances-das-partidas.json"), "utf-8")) as Record<string, string>;
  const lances = memoria[chaveDaPartida(linkPartida)];
  if (!lances) throw new Error(`Partida sem lances: ${linkPartida}. Rode scripts/lances-das-partidas.py`);
  return lances.split(" ");
}

const separar = (l: Lances) => ({ lances: l.map((x) => x.split(":")[0]), movimentos: l.map((x) => x.split(":")[1]) });

/** A sequência mais repetida com `n` meios-lances. No empate, a que apareceu primeiro. */
function maisRepetida(partidas: Lances[], n: number) {
  const vezes = new Map<string, number>();
  for (const p of partidas) if (p.length >= n) vezes.set(p.slice(0, n).join(" "), (vezes.get(p.slice(0, n).join(" ")) ?? 0) + 1);
  return [...vezes].reduce((a, b) => (b[1] > a[1] ? b : a), ["", 0]);
}

/** As partidas que seguem o tronco: a cada lance, o mais jogado, enquanto `precisa` partidas o repetem. */
function noTronco(partidas: Lances[], precisa: number): Lances[] {
  let grupo = partidas;
  for (let i = 0; i < MINIMO; i++) {
    const porLance = new Map<string, Lances[]>();
    for (const p of grupo) porLance.set(p[i], [...(porLance.get(p[i]) ?? []), p]);
    const maior = [...porLance.values()].reduce((a, b) => (b.length > a.length ? b : a));
    if (maior.length < precisa) break;
    grupo = maior;
  }
  return grupo;
}

/** Entre as candidatas, a de posição mais parecida, no 8º lance, com todas as partidas do grupo. */
function maisParecida(candidatas: Lances[], partidas: Lances[]): Lances {
  const posicaoFinal = (p: Lances) => {
    const { lances, movimentos } = separar(p.slice(0, DE_UMA_PARTIDA));
    return lerPosicao(posicoesDosLances(lances, movimentos).at(-1) ?? "");
  };
  const todas = partidas.map(posicaoFinal);
  const distancia = candidatas.map(posicaoFinal).map((a) => todas.reduce((s, b) => s + a.filter((peca, i) => peca !== b[i]).length, 0));
  return candidatas[distancia.indexOf(Math.min(...distancia))];
}

/** Não termina no meio de uma troca: tira a captura final que a partida responde na mesma casa. */
function semTrocaPelaMetade(lances: Lances, partida: Lances): Lances {
  const destino = (l: string) => l.split(":")[1].slice(2, 4);
  let n = lances.length;
  while (n > 1 && partida[n]?.includes("x") && partida[n - 1].includes("x") && destino(partida[n]) === destino(partida[n - 1])) n--;
  return lances.slice(0, n);
}

/**
 * A linha que representa um grupo de partidas, sempre tirada de partidas dele:
 * - dominante: a sequência mais longa (7 a 12 lances) repetida em 20% das partidas, e em 2 ou mais;
 * - representativa: sem sequência assim, segue os lances mais jogados enquanto 20% os repetem e, das partidas que
 *   sobram, fica a de posição mais parecida com as do grupo todo (8 lances). É uma partida só, não uma linha única;
 * - unica: o grupo só tem uma partida que chegou ao 7º lance; vale ela;
 * - curta: nenhuma chegou lá; vale a mais longa.
 */
export function escolherLinha(partidas: Lances[]): { linha: Lances; origem: Origem; apoio: number } {
  const longas = partidas.filter((p) => p.length >= MINIMO);
  if (longas.length === 0) return { linha: partidas.reduce((a, b) => (b.length > a.length ? b : a)), origem: "curta", apoio: 1 };
  const precisa = Math.max(2, Math.ceil(partidas.length * PARTE_DOMINANTE));
  for (let n = MAXIMO; n >= MINIMO; n--) {
    const [sequencia, vezes] = maisRepetida(longas, n);
    if (vezes < precisa) continue;
    const partida = longas.find((p) => p.join(" ").startsWith(sequencia)) ?? [];
    return { linha: semTrocaPelaMetade(partida.slice(0, n), partida), origem: "dominante", apoio: vezes };
  }
  const partida = maisParecida(noTronco(longas, precisa), longas);
  return { linha: semTrocaPelaMetade(partida.slice(0, DE_UMA_PARTIDA), partida), origem: longas.length === 1 ? "unica" : "representativa", apoio: 1 };
}

/** Cada capítulo e variação da abertura, com a linha tirada das partidas dele. */
export function formacoesDosCapitulos(e: EstatisticaDaFamilia) {
  const slug = e.familia.slug;
  const montar = (id: "s" | "v", alvo: { id: string; nome: string; brancas: number; pretas: number }, tipo: "capitulo" | "variacao", partidas: PartidaNoGuia[]) => {
    const { linha, ...escolha } = escolherLinha(partidas.map((p) => lancesDaPartida(p.linkPartida)));
    const nome = lancesEmPortugues(alvo.nome);
    const formacao: Formacao = { id: `${id}:${alvo.id}`, nome, curto: nome, ...separar(linha), pretas: alvo.pretas > alvo.brancas, tipo };
    return { formacao, partidas: partidas.length, ...escolha };
  };
  const idDoSistema = (p: PartidaNoGuia) => sistemaDaAbertura(slug, p.aberturaLimpa)?.id ?? "outras";
  return [
    ...e.grupos.map((g) => montar("s", g, "capitulo", e.partidas.filter((p) => idDoSistema(p) === g.id))),
    ...e.variacoes.map((v) =>
      montar("v", v, e.grupos.length > 0 ? "variacao" : "capitulo", e.partidas.filter((p) => idDaVariacao(p.aberturaTraduzida) === v.id)),
    ),
  ];
}

/** Tudo o que o tabuleiro da abertura pode mostrar. A primeira é a que abre a página. */
export function formacoesDaAbertura(e: EstatisticaDaFamilia): Formacao[] {
  const classicas = linhasDaFamilia(e.familia.slug).map(({ nome, lances, movimentos }, i) => ({ id: `c:${i}`, nome, curto: nome, lances, movimentos, tipo: "classica" as const }));
  const todas: Formacao[] = [...classicas, ...formacoesDosCapitulos(e).map((f) => f.formacao)];
  const semAbertura = (f: Formacao) => (f.tipo === "classica" ? f.nome : f.nome.replace(/^[^,]+, (?!ou )/, ""));
  const vezes = new Map<string, number>();
  for (const f of todas) for (const n of new Set([f.nome, semAbertura(f)])) vezes.set(n, (vezes.get(n) ?? 0) + 1);
  return todas.map((f) => ({ ...f, curto: vezes.get(semAbertura(f)) === 1 ? semAbertura(f) : f.nome }));
}
