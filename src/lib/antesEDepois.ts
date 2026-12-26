// O diagnóstico guardado ao lado do novo. Só entram no "depois" as partidas que acabaram depois da última do guardado: assim nenhuma
// conta duas vezes e pedir 25 em vez de 10 não traz partida mais velha que o "antes".

import { FAMILIAS, familiaDaAbertura } from "./aberturas";
import type { AnaliseDaPartida } from "./analiseDaPartida";
import type { PartidaDaPessoa } from "./chessCom";
import type { ConceitoDoErro } from "./conceitoDoErro";
import type { Cor, Resultado } from "./placar";

/** Menos partidas novas que isto não se compara: é a menor análise que a aba oferece. */
export const NOVAS_PARA_COMPARAR = 5;
const LINHAS = 3;

type Tatica = ConceitoDoErro["tatica"];
/** `conceitos`: null enquanto o motor não olhou a partida. */
export type PartidaNoResumo = { link: string; fim: number; familia: string; cor: Cor; resultado: Resultado; conceitos: Tatica[] | null };
export type Resumo = { em: number; partidas: PartidaNoResumo[] };

export function resumir(partidas: PartidaDaPessoa[], analiseDe: (p: PartidaDaPessoa) => AnaliseDaPartida | undefined, em: number): Resumo {
  return {
    em,
    partidas: partidas.map((p) => ({
      link: p.link,
      fim: p.fim,
      familia: familiaDaAbertura(p.abertura).slug,
      cor: p.cor,
      resultado: p.resultado,
      // Partida sem lances não tem o que procurar: não segura a comparação das outras.
      conceitos: p.movimentos.length === 0 ? [] : (analiseDe(p)?.erros.flatMap((e) => e.conceito?.tatica ?? []).filter((t, i, todas) => todas.indexOf(t) === i) ?? null),
    })),
  };
}

const ultima = (r: Resumo) => Math.max(...r.partidas.map((p) => p.fim));
const novasDesde = (base: Resumo, atual: Resumo) => atual.partidas.filter((p) => p.fim > ultima(base));

/** O que fica guardado (até dois). Com poucas partidas novas o "antes" não anda; só ganha os conceitos que faltavam. */
export function guardarResumo(guardados: Resumo[], atual: Resumo): Resumo[] {
  const base = guardados.at(-1);
  if (!base) return [atual];
  if (novasDesde(base, atual).length >= NOVAS_PARA_COMPARAR) return [base, atual];
  const conceitos = new Map(atual.partidas.map((p) => [p.link, p.conceitos]));
  return [...guardados.slice(0, -1), { ...base, partidas: base.partidas.map((p) => ({ ...p, conceitos: conceitos.get(p.link) ?? p.conceitos })) }];
}

export type Lado = { partidas: number; derrotas: number };
export type Comparacao = {
  antes: Lado;
  depois: Lado;
  /** Até quando vai o "antes", em segundos. */
  ate: number;
  aberturas: { nome: string; cor: Cor; antes: Lado; depois: Lado }[];
  /** Em quantas partidas cada um apareceu. Null: falta procurar os erros em alguma partida dos dois lados. */
  conceitos: { tatica: Tatica; antes: number; depois: number }[] | null;
};

const lado = (partidas: PartidaNoResumo[]): Lado => ({ partidas: partidas.length, derrotas: partidas.filter((p) => p.resultado === "derrota").length });

function comparar(base: Resumo, novas: PartidaNoResumo[]): Comparacao {
  const antes = base.partidas;
  const chaves = [...new Set([...antes, ...novas].filter((p) => p.familia !== "outras").map((p) => `${p.familia} ${p.cor}`))];
  const aberturas = chaves
    .map((chave) => {
      const daqui = (lista: PartidaNoResumo[]) => lado(lista.filter((p) => `${p.familia} ${p.cor}` === chave));
      const [slug, cor] = chave.split(" ") as [string, Cor];
      return { nome: FAMILIAS.find((f) => f.slug === slug)?.nome ?? slug, cor, antes: daqui(antes), depois: daqui(novas) };
    })
    .sort((a, b) => b.antes.derrotas - a.antes.derrotas || b.antes.partidas + b.depois.partidas - a.antes.partidas - a.depois.partidas)
    .slice(0, LINHAS);
  const inteiros = [...antes, ...novas].every((p) => p.conceitos !== null);
  const vezes = (lista: PartidaNoResumo[], t: Tatica) => lista.filter((p) => p.conceitos?.includes(t)).length;
  const taticas = [...new Set([...antes, ...novas].flatMap((p) => p.conceitos ?? []))];
  const conceitos = taticas.map((tatica) => ({ tatica, antes: vezes(antes, tatica), depois: vezes(novas, tatica) })).sort((a, b) => b.antes - a.antes || b.depois - a.depois);
  return { antes: lado(antes), depois: lado(novas), ate: ultima(base), aberturas, conceitos: inteiros ? conceitos.slice(0, LINHAS) : null };
}

/** A comparação com o guardado mais recente que tenha partidas novas o bastante; sem nenhum, quantas novas já há. */
export function antesEDepois(guardados: Resumo[], atual: Resumo): Comparacao | { novas: number } | null {
  if (guardados.length === 0) return null;
  for (const base of [...guardados].reverse()) {
    const novas = novasDesde(base, atual);
    if (novas.length >= NOVAS_PARA_COMPARAR) return comparar(base, novas);
  }
  return { novas: novasDesde(guardados.at(-1)!, atual).length };
}
