import { carregarTemporadas } from "./dados";
import { temResumo } from "./conteudo";
import {
  CONCEITOS,
  FAIXAS,
  conceitosDaRegra,
  ehBordao,
  faixaDoRating,
  mediana,
  type FaixaId,
} from "./conceitos";

export type Licao = {
  temporada: number;
  episodio: number;
  titulo: string;
  /** Rating do Krikor no episódio (mediana das partidas). */
  rating: number;
  texto: string;
  /** Quão no começo do texto o conceito aparece; menor = mais central. */
  posicao: number;
};

export type EpisodioDoConceito = { temporada: number; episodio: number; titulo: string; rating: number };

export type ConceitoNaFaixa = {
  /** Quantas lições ligam o conceito a esta faixa. */
  licoes: number;
  /** Episódios que têm ao menos uma lição do conceito, em ordem de temporada e episódio. */
  episodios: EpisodioDoConceito[];
  /** As lições mais centrais, no máximo uma por episódio. */
  destaques: Licao[];
};

const POR_DESTAQUE = 8;

export function chaveDoEpisodio(e: { temporada: number; episodio: number }): string {
  return `${e.temporada}:${e.episodio}`;
}

/** No máximo tantas lições da mesma temporada entre os destaques, para variar a origem. */
const POR_TEMPORADA = 2;

/**
 * Escolhe as lições mais centrais, uma por episódio: assunto no começo do texto e frase curta.
 * Limita as da mesma temporada para os destaques não virarem a mesma ideia repetida.
 */
export function escolherDestaques(licoes: Licao[], quantas = POR_DESTAQUE): Licao[] {
  const melhorPorEpisodio = new Map<string, Licao>();
  for (const l of licoes) {
    const chave = chaveDoEpisodio(l);
    const atual = melhorPorEpisodio.get(chave);
    if (!atual || l.posicao < atual.posicao || (l.posicao === atual.posicao && l.texto.length < atual.texto.length)) {
      melhorPorEpisodio.set(chave, l);
    }
  }
  const ordenadas = [...melhorPorEpisodio.values()].sort(
    (a, b) => a.posicao - b.posicao || a.texto.length - b.texto.length || a.temporada - b.temporada || a.episodio - b.episodio,
  );
  const porTemporada = new Map<number, number>();
  const escolhidas: Licao[] = [];
  for (const l of ordenadas) {
    const n = porTemporada.get(l.temporada) ?? 0;
    if (n >= POR_TEMPORADA) continue;
    porTemporada.set(l.temporada, n + 1);
    escolhidas.push(l);
    if (escolhidas.length === quantas) break;
  }
  return escolhidas;
}

type Indice = Map<string, Map<FaixaId, ConceitoNaFaixa>>;

let memoizado: Indice | null = null;

/** Para cada conceito e faixa de rating, as lições e os episódios (todo o conteúdo das 7 temporadas). */
export function indiceDeConceitos(): Indice {
  if (memoizado) return memoizado;
  const licoes = new Map<string, Map<FaixaId, Licao[]>>();
  for (const c of CONCEITOS) licoes.set(c.slug, new Map(FAIXAS.map((f) => [f.id, []])));

  for (const temporada of carregarTemporadas()) {
    for (const ep of temporada.episodios) {
      if (!temResumo(ep.conteudo)) continue;
      const rating = mediana(ep.partidas.map((p) => p.ratingKrikor).filter((r): r is number => r !== null));
      if (rating === null) continue;
      const faixa = faixaDoRating(rating);
      for (const texto of ep.conteudo.regrasDeOuro) {
        if (ehBordao(texto)) continue;
        for (const { slug, posicao } of conceitosDaRegra(texto)) {
          licoes.get(slug)?.get(faixa)?.push({
            temporada: temporada.numero,
            episodio: ep.numero,
            titulo: ep.conteudo.titulo,
            rating: Math.round(rating),
            texto,
            posicao,
          });
        }
      }
    }
  }

  const indice: Indice = new Map();
  for (const [slug, porFaixa] of licoes) {
    const resultado = new Map<FaixaId, ConceitoNaFaixa>();
    for (const [faixa, lista] of porFaixa) {
      const episodios = new Map<string, EpisodioDoConceito>();
      for (const l of lista) {
        episodios.set(chaveDoEpisodio(l), {
          temporada: l.temporada,
          episodio: l.episodio,
          titulo: l.titulo,
          rating: l.rating,
        });
      }
      resultado.set(faixa, {
        licoes: lista.length,
        episodios: [...episodios.values()].sort((a, b) => a.temporada - b.temporada || a.episodio - b.episodio),
        destaques: escolherDestaques(lista),
      });
    }
    indice.set(slug, resultado);
  }
  memoizado = indice;
  return indice;
}
