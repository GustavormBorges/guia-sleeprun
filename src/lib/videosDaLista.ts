import { agruparPor } from "./busca";
import type { SituacaoNoVideo } from "./dados";
import type { ItemDaBusca } from "./indice";
import type { Cor } from "./placar";

export type PartidaDaLista = {
  cor?: Cor;
  abertura: string;
  linkPartida: string;
  linkVideo: string;
  inicio?: number;
  situacao?: SituacaoNoVideo;
  /** O minuto leva à análise da partida. */
  analise?: boolean;
};

/** Um episódio como toda lista do site o mostra, com as partidas que os filtros deixaram. */
export type VideoDaLista = {
  temporada: number;
  numero: number;
  titulo: string;
  /** O que o vídeo é, quando não é um episódio numerado; vazio nos episódios. */
  foraDaSerie: string;
  temResumo: boolean;
  /** Vazio no grupo das partidas sem vídeo na série. */
  linkVideo: string;
  faixaRating: string;
  data: string;
  /** Total de partidas do vídeo, mesmo as que o filtro esconde. */
  total: number;
  partidas: PartidaDaLista[];
};

/** Itens iniciais de toda lista de episódios e quantos cada "Mostrar mais" acrescenta. */
export const POR_PAGINA = 60;

const COR = { b: "brancas", p: "pretas" } as const;

export function partidaDoItem(i: ItemDaBusca): PartidaDaLista {
  return {
    cor: i.c && COR[i.c],
    abertura: i.a,
    linkPartida: i.lp,
    linkVideo: i.vi ? `https://www.youtube.com/watch?v=${i.vi}` : "",
    inicio: i.ini,
    situacao: i.si,
    analise: i.an,
  };
}

/** Junta as partidas por vídeo, na ordem em que a primeira de cada um aparece. */
export function videosDosItens(itens: ItemDaBusca[]): VideoDaLista[] {
  return agruparPor(itens, (i) => `${i.t}-${i.e}`).map(([, lista]) => {
    const [i] = lista;
    const partidas = lista.map(partidaDoItem);
    return {
      temporada: i.t,
      numero: i.e,
      titulo: i.ti,
      foraDaSerie: i.fs,
      temResumo: i.rs,
      linkVideo: partidas[0].linkVideo,
      faixaRating: i.fx,
      data: i.d,
      total: i.n,
      partidas,
    };
  });
}

/** O texto do botão diz quantos entram agora e quantos faltam. */
export function rotuloDeMais(total: number, limite: number): string {
  const faltam = total - limite;
  if (faltam <= POR_PAGINA) return faltam === 1 ? "Mostrar o último episódio" : `Mostrar os últimos ${faltam} episódios`;
  return `Mostrar mais ${POR_PAGINA} (faltam ${faltam} episódios)`;
}
