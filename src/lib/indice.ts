import { FAMILIAS, familiaDaAbertura, nomeSemLances, type FamiliaDeAbertura } from "./aberturas";
import { idDaVariacao } from "./busca";
import { idDoVideo, temResumo } from "./conteudo";
import { traduzirAbertura } from "./traduzirAbertura";
import { carregarTemporadas, type Partida, type Temporada } from "./dados";
import { aproveitamento, placar, type Placar } from "./resultados";

/** Uma partida com o contexto (temporada, episódio, família) de que as páginas precisam. */
export type PartidaNoGuia = Partida & {
  temporada: number;
  episodio: number;
  tituloDoEpisodio: string;
  episodioTemResumo: boolean;
  foraDaSerie: boolean;
  aberturaLimpa: string;
  /** Nome em português, só para exibição. */
  aberturaTraduzida: string;
  familia: FamiliaDeAbertura;
};

let memoria: PartidaNoGuia[] | null = null;

/** Todas as partidas do guia. Sem argumento, lê os arquivos uma vez só e guarda o resultado. */
export function todasAsPartidas(temporadas?: Temporada[]): PartidaNoGuia[] {
  if (temporadas) return montarPartidas(temporadas);
  memoria ??= montarPartidas(carregarTemporadas());
  return memoria;
}

function montarPartidas(temporadas: Temporada[]): PartidaNoGuia[] {
  return temporadas.flatMap((t) =>
    t.episodios.flatMap((ep) =>
      ep.partidas.map((p) => ({
        ...p,
        temporada: t.numero,
        episodio: ep.numero,
        tituloDoEpisodio: ep.conteudo?.titulo ?? "",
        episodioTemResumo: temResumo(ep.conteudo),
        foraDaSerie: ep.conteudo?.foraDaSerie ?? false,
        aberturaLimpa: nomeSemLances(p.abertura),
        aberturaTraduzida: traduzirAbertura(p.abertura),
        familia: familiaDaAbertura(p.abertura),
      })),
    ),
  );
}

/** Formato enxuto enviado ao navegador na busca geral (1546 itens, então chaves curtas). */
export type ItemDaBusca = {
  t: number;
  e: number;
  ti: string;
  rs: boolean;
  fs: boolean;
  a: string;
  /** Nome original em inglês, para a busca achar nos dois idiomas. */
  ao: string;
  f: string;
  v: string;
  rk: number | null;
  ra: number | null;
  pk: number | null;
  pa: number | null;
  d: string;
  lp: string;
  c?: "b" | "p";
  r?: "v" | "d" | "e";
  /** Id do vídeo e segundo em que a partida começa; só nas partidas cujo começo foi achado. */
  vi?: string;
  ini?: number;
};

const COR_CURTA = { brancas: "b", pretas: "p" } as const;
const RESULTADO_CURTO = { vitoria: "v", derrota: "d", empate: "e" } as const;

export function paraItemDaBusca(p: PartidaNoGuia): ItemDaBusca {
  const item: ItemDaBusca = {
    t: p.temporada,
    e: p.episodio,
    ti: p.tituloDoEpisodio,
    rs: p.episodioTemResumo,
    fs: p.foraDaSerie,
    a: p.aberturaTraduzida,
    ao: p.aberturaLimpa,
    f: p.familia.slug,
    v: p.adversario,
    rk: p.ratingKrikor,
    ra: p.ratingAdversario,
    pk: p.precisaoKrikor,
    pa: p.precisaoAdversario,
    d: p.data,
    lp: p.linkPartida,
  };
  if (p.cor) item.c = COR_CURTA[p.cor];
  if (p.resultado) item.r = RESULTADO_CURTO[p.resultado];
  const video = idDoVideo(p.linkVideo);
  if (p.inicio !== undefined && video) {
    item.vi = video;
    item.ini = p.inicio;
  }
  return item;
}

/** Partidas com o mesmo nome em português (um ou mais nomes originais sem lances). */
export type Variacao = { id: string; nome: string; originais: string[]; partidas: number; placar: Placar };

export type EstatisticaDaFamilia = {
  familia: FamiliaDeAbertura;
  partidas: PartidaNoGuia[];
  placar: Placar;
  aproveitamento: number | null;
  variacoes: Variacao[];
};

/** Famílias com ao menos uma partida, da mais jogada para a menos jogada. */
export function estatisticasPorFamilia(partidas: PartidaNoGuia[]): EstatisticaDaFamilia[] {
  return FAMILIAS.map((familia) => {
    const daFamilia = partidas.filter((p) => p.familia.slug === familia.slug);
    const porNome = new Map<string, PartidaNoGuia[]>();
    // Agrupa pelo identificador, o mesmo que o filtro `v` compara, para os dois nunca divergirem.
    for (const p of daFamilia) {
      const id = idDaVariacao(p.aberturaTraduzida);
      porNome.set(id, [...(porNome.get(id) ?? []), p]);
    }
    const pl = placar(daFamilia);
    return {
      familia,
      partidas: daFamilia,
      placar: pl,
      aproveitamento: aproveitamento(pl),
      variacoes: [...porNome.entries()]
        .map(([id, lista]) => ({
          id,
          nome: lista[0].aberturaTraduzida,
          originais: [...new Set(lista.map((p) => p.aberturaLimpa))],
          partidas: lista.length,
          placar: placar(lista),
        }))
        .sort((a, b) => b.partidas - a.partidas || a.nome.localeCompare(b.nome)),
    };
  })
    .filter((e) => e.partidas.length > 0)
    .sort((a, b) => b.partidas.length - a.partidas.length);
}

export function resumoDaSerie(partidas: PartidaNoGuia[]) {
  const ratings = partidas.map((p) => p.ratingKrikor).filter((r): r is number => r !== null);
  const pl = placar(partidas);
  return {
    partidas: partidas.length,
    ratingInicial: ratings[0] ?? null,
    ratingFinal: ratings[ratings.length - 1] ?? null,
    ratingMaximo: ratings.length ? Math.max(...ratings) : null,
    placar: pl,
    aproveitamento: aproveitamento(pl),
  };
}
