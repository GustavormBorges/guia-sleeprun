import { FAMILIAS, familiaDaAbertura, nomeSemLances, type FamiliaDeAbertura } from "./aberturas";
import { idDaVariacao } from "./busca";
import { idDoVideo, temResumo } from "./conteudo";
import { traduzirAbertura } from "./traduzirAbertura";
import { carregarTemporadas, faixaDeRating, type Partida, type SituacaoNoVideo, type Temporada } from "./dados";
import { aproveitamento, placar, type Placar } from "./resultados";
import { SISTEMAS, nomeGenerico, sistemaDaAbertura } from "./sistemas";

/** Uma partida com o contexto (temporada, episódio, família) de que as páginas precisam. */
export type PartidaNoGuia = Partida & {
  temporada: number;
  episodio: number;
  tituloDoEpisodio: string;
  episodioTemResumo: boolean;
  foraDaSerie: string;
  partidasNoEpisodio: number;
  /** Rating do Krikor no vídeo inteiro ("1049–1057"). */
  faixaDoEpisodio: string;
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
        foraDaSerie: ep.conteudo?.foraDaSerie ?? "",
        partidasNoEpisodio: ep.partidas.length,
        faixaDoEpisodio: faixaDeRating(ep),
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
  /** Total de partidas do vídeo, mesmo as que o filtro esconde. */
  n: number;
  /** Faixa de rating do Krikor no vídeo inteiro. */
  fx: string;
  rs: boolean;
  /** O que o vídeo é, quando não é um episódio numerado; vazio nos episódios. */
  fs: string;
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
  /** Id do vídeo; ausente nas partidas sem vídeo na série. */
  vi?: string;
  /** Segundo em que a partida começa; só nas partidas cujo começo foi achado. */
  ini?: number;
  /** O minuto leva à análise da partida. */
  an?: true;
  /** Situação da partida no vídeo. */
  si?: SituacaoNoVideo;
  /** Partida sem vídeo na série: não tem o que marcar como visto. */
  sv?: true;
};

const COR_CURTA = { brancas: "b", pretas: "p" } as const;
const RESULTADO_CURTO = { vitoria: "v", derrota: "d", empate: "e" } as const;

export function paraItemDaBusca(p: PartidaNoGuia): ItemDaBusca {
  const item: ItemDaBusca = {
    t: p.temporada,
    e: p.episodio,
    ti: p.tituloDoEpisodio,
    n: p.partidasNoEpisodio,
    fx: p.faixaDoEpisodio,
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
  if (video) item.vi = video;
  else item.sv = true;
  if (p.inicio !== undefined) item.ini = p.inicio;
  if (p.analise) item.an = true;
  if (p.situacao) item.si = p.situacao;
  return item;
}

/** Partidas com o mesmo nome em português (um ou mais nomes originais sem lances). */
export type Variacao = {
  id: string;
  nome: string;
  originais: string[];
  partidas: number;
  /** Partidas com o Krikor de cada cor. */
  brancas: number;
  pretas: number;
  placar: Placar;
  /** O nome não diz o sistema ("Defesa Siciliana"). */
  generica: boolean;
};

/** Um sistema (ou "Outras linhas", id `outras`) com as variações dele. */
export type GrupoDeVariacoes = Omit<Variacao, "originais" | "generica"> & { variacoes: Variacao[] };

export type EstatisticaDaFamilia = {
  familia: FamiliaDeAbertura;
  partidas: PartidaNoGuia[];
  placar: Placar;
  aproveitamento: number | null;
  variacoes: Variacao[];
  /** Variações agrupadas por sistema, com "Outras linhas" no fim; vazio se a família não tem sistemas. */
  grupos: GrupoDeVariacoes[];
};

const contar = (partidas: PartidaNoGuia[]) => ({
  partidas: partidas.length,
  brancas: partidas.filter((p) => p.cor === "brancas").length,
  pretas: partidas.filter((p) => p.cor === "pretas").length,
  placar: placar(partidas),
});

function agruparPorSistema(familia: string, partidas: PartidaNoGuia[], variacoes: Variacao[]): GrupoDeVariacoes[] {
  if (!SISTEMAS[familia]) return [];
  const idDoSistema = (nome: string) => sistemaDaAbertura(familia, nome)?.id ?? "outras";
  return [...SISTEMAS[familia].map(([, s]) => s), { id: "outras", nome: "Outras linhas" }]
    .map((s) => ({
      ...s,
      ...contar(partidas.filter((p) => idDoSistema(p.aberturaLimpa) === s.id)),
      variacoes: variacoes.filter((v) => idDoSistema(v.originais[0]) === s.id),
    }))
    .filter((g) => g.partidas > 0)
    .sort((a, b) => Number(a.id === "outras") - Number(b.id === "outras") || b.partidas - a.partidas);
}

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
    const variacoes = [...porNome.entries()]
      .map(([id, lista]) => ({
        id,
        nome: lista[0].aberturaTraduzida,
        originais: [...new Set(lista.map((p) => p.aberturaLimpa))],
        ...contar(lista),
        generica: nomeGenerico(lista[0].aberturaLimpa),
      }))
      .sort((a, b) => b.partidas - a.partidas || a.nome.localeCompare(b.nome));
    return {
      familia,
      partidas: daFamilia,
      placar: pl,
      aproveitamento: aproveitamento(pl),
      variacoes,
      grupos: agruparPorSistema(familia.slug, daFamilia, variacoes),
    };
  })
    .filter((e) => e.partidas.length > 0)
    .sort((a, b) => b.partidas.length - a.partidas.length);
}
