// Das partidas da pessoa para os episódios do Krikor. A conta, por abertura e cor:
// - cada partida vale 1 ponto (o que ela mais joga);
// - a derrota conta em dobro, 2 pontos (onde ela mais perde pesa mais);
// - brancas e pretas são contas separadas, e o episódio é sempre do Krikor com a mesma cor dela;
// - no empate, vem primeiro a que tem mais derrotas e, depois, a jogada mais recentemente.
// Na abertura escolhida, primeiro a partida que ela marcou para rever; depois as não vistas, das mais parecidas
// com o que ela joga (mesmo sistema, mesma variação) para as menos.

import { familiaDaAbertura, nomeSemLances, type FamiliaDeAbertura } from "./aberturas";
import type { PartidaDaPessoa } from "./chessCom";
import type { ItemDaBusca } from "./indice";
import { placar, type Cor, type Placar } from "./placar";
import type { Revisao } from "./revisao";
import { sistemaDaAbertura } from "./sistemas";
import { chaveDaPartida } from "./vistos";

const EPISODIOS = 3;
const COR_CURTA = { brancas: "b", pretas: "p" } as const;

/** O que a pessoa jogou de uma abertura com uma cor. */
export type AberturaJogada = {
  familia: FamiliaDeAbertura;
  cor: Cor;
  partidas: PartidaDaPessoa[];
  placar: Placar;
  pontos: number;
  /** Quantas partidas do Krikor o Guia abre no minuto, nesta abertura e com esta cor. Zero: o Guia não cobre. */
  noGuia: number;
};

export type Indicacao = { abertura: AberturaJogada; item: ItemDaBusca; href: string; paraRever: boolean };

export type Diagnostico = {
  partidas: PartidaDaPessoa[];
  total: number;
  placar: Placar;
  /** Da mais jogada para a menos. */
  jogadas: AberturaJogada[];
  /** Só as com derrota, da que mais perdeu para a que menos. */
  derrotas: AberturaJogada[];
  indicacoes: Indicacao[];
};

const pontosDa = (p: PartidaDaPessoa) => (p.resultado === "derrota" ? 2 : 1);
const maisRecente = (a: AberturaJogada, b: AberturaJogada) => b.partidas[0].fim - a.partidas[0].fim;

/** As partidas do Krikor que servem: mesma abertura, mesma cor e o minuto da partida (não o da análise). */
const doKrikor = (indice: ItemDaBusca[], familia: string, cor: Cor) =>
  familia === "outras" ? [] : indice.filter((i) => i.f === familia && i.c === COR_CURTA[cor] && i.vi && i.ini !== undefined && !i.an);

/** `partidas` vêm da mais nova para a mais velha. */
export function agruparJogadas(partidas: PartidaDaPessoa[], indice: ItemDaBusca[]): AberturaJogada[] {
  const grupos = new Map<string, Pick<AberturaJogada, "familia" | "cor" | "partidas">>();
  for (const p of partidas) {
    const familia = familiaDaAbertura(p.abertura);
    const chave = `${familia.slug} ${p.cor}`;
    const grupo = grupos.get(chave) ?? { familia, cor: p.cor, partidas: [] };
    grupo.partidas.push(p);
    grupos.set(chave, grupo);
  }
  return [...grupos.values()].map((g) => ({
    ...g,
    placar: placar(g.partidas),
    pontos: g.partidas.reduce((s, p) => s + pontosDa(p), 0),
    noGuia: doKrikor(indice, g.familia.slug, g.cor).length,
  }));
}

/** As partidas do Krikor para esta abertura, da melhor indicação para a pior. As já vistas ficam de fora. */
function candidatas(a: AberturaJogada, indice: ItemDaBusca[], vistos: ReadonlySet<string>, revisao: Revisao): ItemDaBusca[] {
  const { slug } = a.familia;
  const sistema = (nome: string) => sistemaDaAbertura(slug, nome)?.id;
  const minhas = a.partidas.map((p) => ({ nome: nomeSemLances(p.abertura), pontos: pontosDa(p) }));
  const soma = (serve: (nome: string) => boolean) => minhas.reduce((s, m) => s + (serve(m.nome) ? m.pontos : 0), 0);
  return doKrikor(indice, slug, a.cor)
    .map((item) => {
      const id = chaveDaPartida(item.lp);
      const dela = sistema(item.ao);
      return {
        item,
        visto: vistos.has(id),
        rever: Number(revisao.has(id)),
        noSistema: dela ? soma((nome) => sistema(nome) === dela) : 0,
        naVariacao: soma((nome) => nome === item.ao),
      };
    })
    .filter((c) => c.rever || !c.visto)
    // A ordem é estável: no empate vale a do índice, da primeira temporada para a última. Rating não entra: não há prova de que ajude.
    .sort((x, y) => y.rever - x.rever || y.noSistema - x.noSistema || y.naVariacao - x.naVariacao)
    .map((c) => c.item);
}

/** A página da abertura, já com a cor e o sistema da partida indicada. */
function enderecoDaAbertura(a: AberturaJogada, item: ItemDaBusca): string {
  const sistema = sistemaDaAbertura(a.familia.slug, item.ao)?.id;
  return `/aberturas/${a.familia.slug}/?${sistema ? `sistema=${sistema}&` : ""}c=${COR_CURTA[a.cor]}#partidas`;
}

/** As aberturas na ordem dos pontos, cada uma com as partidas do Krikor que servem, da melhor para a pior. */
export function filasPorAbertura(jogadas: AberturaJogada[], indice: ItemDaBusca[], vistos: ReadonlySet<string>, revisao: Revisao): { abertura: AberturaJogada; itens: ItemDaBusca[] }[] {
  return [...jogadas]
    .sort((a, b) => b.pontos - a.pontos || b.placar.derrotas - a.placar.derrotas || maisRecente(a, b))
    .map((abertura) => ({ abertura, itens: candidatas(abertura, indice, vistos, revisao) }));
}

/** Um episódio de cada abertura, na ordem dos pontos; se faltar abertura, dá mais voltas até completar três. */
function indicar(jogadas: AberturaJogada[], indice: ItemDaBusca[], vistos: ReadonlySet<string>, revisao: Revisao): Indicacao[] {
  const filas = filasPorAbertura(jogadas, indice, vistos, revisao);
  const indicacoes: Indicacao[] = [];
  const episodios = new Set<string>();
  while (indicacoes.length < EPISODIOS && filas.some((f) => f.itens.length > 0)) {
    for (const { abertura, itens } of filas) {
      if (indicacoes.length === EPISODIOS) break;
      let item = itens.shift();
      while (item && episodios.has(`${item.t}-${item.e}`)) item = itens.shift();
      if (!item) continue;
      episodios.add(`${item.t}-${item.e}`);
      indicacoes.push({ abertura, item, href: enderecoDaAbertura(abertura, item), paraRever: revisao.has(chaveDaPartida(item.lp)) });
    }
  }
  return indicacoes;
}

export function diagnosticar(partidas: PartidaDaPessoa[], indice: ItemDaBusca[], vistos: ReadonlySet<string>, revisao: Revisao): Diagnostico {
  const jogadas = agruparJogadas(partidas, indice).sort((a, b) => b.partidas.length - a.partidas.length || maisRecente(a, b));
  return {
    partidas,
    total: partidas.length,
    placar: placar(partidas),
    jogadas,
    derrotas: jogadas.filter((a) => a.placar.derrotas > 0).sort((a, b) => b.placar.derrotas - a.placar.derrotas || maisRecente(a, b)),
    indicacoes: indicar(jogadas, indice, vistos, revisao),
  };
}
