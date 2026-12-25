import { familiaDaAbertura } from "./aberturas";
import { traduzirAbertura } from "./traduzirAbertura";
import type { Partida } from "./dados";
import type { ItemDaBusca } from "./indice";

/**
 * Normaliza texto para busca: sem acentos, minúsculo e com qualquer pontuação
 * (hífen, ponto, apóstrofo) tratada como espaço. Assim "Caro-Kann" acha "Caro Kann".
 */
export function normalizar(texto: string): string {
  return texto
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

/**
 * Identificador da variação no endereço (`?v=`), a partir do nome em português. Nomes originais
 * que viram o mesmo nome em português formam uma variação só.
 */
export function idDaVariacao(nomeEmPortugues: string): string {
  return normalizar(nomeEmPortugues).replaceAll(" ", "-");
}

/** Todas as palavras do termo (já normalizado) aparecem no texto, em qualquer ordem. */
export function combinaTodas(texto: string, termoNormalizado: string): boolean {
  const normalizado = normalizar(texto);
  return termoNormalizado.split(" ").every((palavra) => normalizado.includes(palavra));
}

export type CorCurta = "b" | "p";

/** Filtros da busca geral e da página da família; vazio é desligado. */
export type Filtros = { temporada: string; familia: string; variacao: string; resultado: string; cor: CorCurta | "" };

/** A cor do Krikor no endereço (`?c=b`; links antigos da temporada usam `brancas` e `pretas`); outro valor é "todas". */
export function corDoEndereco(params: { get(nome: string): string | null }): CorCurta | "" {
  const c = params.get("c");
  if (c === "b" || c === "brancas") return "b";
  return c === "p" || c === "pretas" ? "p" : "";
}

export function passaNosFiltros(i: ItemDaBusca, f: Filtros): boolean {
  if (f.temporada && String(i.t) !== f.temporada) return false;
  if (f.familia && i.f !== f.familia) return false;
  if (f.variacao && idDaVariacao(i.a) !== f.variacao) return false;
  if (f.resultado && i.r !== f.resultado) return false;
  return !f.cor || i.c === f.cor;
}

/** Quantas partidas cada opção de cor mostraria: todos os filtros valem, menos o da própria cor. */
export function contarPorCor(itens: ItemDaBusca[], filtros: Filtros): Record<CorCurta | "", number> {
  const contar = (cor: CorCurta | "") => itens.filter((i) => passaNosFiltros(i, { ...filtros, cor })).length;
  return { "": contar(""), b: contar("b"), p: contar("p") };
}

/** Como `Map.groupBy`, que falta no Safari anterior ao 17.4. */
export function agruparPor<T>(lista: T[], chaveDe: (item: T) => string): Array<[string, T[]]> {
  const grupos = new Map<string, T[]>();
  for (const item of lista) {
    const chave = chaveDe(item);
    const grupo = grupos.get(chave);
    if (grupo) grupo.push(item);
    else grupos.set(chave, [item]);
  }
  return [...grupos];
}

/** "20/8/2024" → 20240820, para ordenar por data. */
export function chaveData(data: string): number {
  const [d, m, a] = data.split("/").map(Number);
  return a * 10000 + m * 100 + d;
}

/**
 * Filtros da página de temporada. `termo` só vem quando o índice da busca não carregou: aí vale o texto livre,
 * cada palavra em qualquer lugar do título, abertura, adversário ou família.
 */
export function filtrarPartidas(
  partidas: Partida[],
  titulo: string,
  termo: string,
  familia: string,
  resultado: string,
): Partida[] {
  return partidas.filter((p) => {
    const fam = familiaDaAbertura(p.abertura);
    if (familia && fam.slug !== familia) return false;
    if (resultado && p.resultado !== resultado) return false;
    return !termo || combinaTodas(`${titulo} ${p.abertura} ${traduzirAbertura(p.abertura)} ${p.adversario} ${fam.nome}`, termo);
  });
}
