import { readFileSync } from "node:fs";
import path from "node:path";
import { carregarTemporadas } from "./dados";
import { estatisticasPorFamilia, todasAsPartidas } from "./indice";
import { linhasDaFamilia } from "./linhasDeAbertura";
import { casasDoLance, type LinhaDeAbertura } from "./tabuleiro";

/** Linha de abertura pronta para o tabuleiro do hero: uma posição por passo (0 = inicial). */
export type LinhaDoSplit = { familia: string; nome: string; lances: string[]; posicoes: string[]; destaques: number[][] };

/** Um "split" do speedrun: uma temporada, com o tempo de vídeo e o que o Krikor mais enfrentou. */
export type Split = {
  temporada: number;
  /** Duração aproximada dos vídeos da temporada, em segundos. */
  segundos: number;
  ratingMin: number | null;
  ratingMax: number | null;
  partidas: number;
  linha: LinhaDoSplit | null;
};

/**
 * Duração aproximada dos vídeos de cada temporada, em segundos (`dados/duracao-dos-videos.json`):
 * o começo do último trecho de legenda de cada vídeo mais 5 s, somado por temporada.
 */
const DURACOES = JSON.parse(readFileSync(path.join(process.cwd(), "dados", "duracao-dos-videos.json"), "utf-8")) as Record<string, number>;

export function duracaoDaTemporada(temporada: number): number {
  return DURACOES[String(temporada)] ?? 0;
}

/** Tempo de vídeo somado das 7 temporadas, em segundos. */
export function duracaoTotal(): number {
  return [1, 2, 3, 4, 5, 6, 7].reduce((soma, t) => soma + duracaoDaTemporada(t), 0);
}

function paraOTabuleiro(familia: string, linha: LinhaDeAbertura): LinhaDoSplit {
  return {
    familia,
    nome: linha.nome,
    lances: linha.lances,
    posicoes: linha.posicoes,
    destaques: linha.posicoes.map((_, passo) => casasDoLance(linha, passo)),
  };
}

/**
 * Os 7 splits, na ordem das temporadas. Cada um joga a família mais enfrentada na temporada;
 * se a mesma família já apareceu num split anterior, entra a próxima linha dela, para o
 * tabuleiro não repetir a mesma sequência.
 */
export function montarSplits(): Split[] {
  const partidas = todasAsPartidas();
  const usadas = new Map<string, number>();
  return carregarTemporadas().map((t) => {
    const familias = estatisticasPorFamilia(partidas.filter((p) => p.temporada === t.numero));
    // A família mais enfrentada que tem linha no tabuleiro ("Outras aberturas" não tem).
    const comLinha = familias.find((f) => linhasDaFamilia(f.familia.slug).length > 0);
    const linhas = comLinha ? linhasDaFamilia(comLinha.familia.slug) : [];
    const vez = comLinha ? (usadas.get(comLinha.familia.slug) ?? 0) : 0;
    if (comLinha) usadas.set(comLinha.familia.slug, vez + 1);
    const linha = linhas.length > 0 ? linhas[vez % linhas.length] : undefined;
    return {
      temporada: t.numero,
      segundos: duracaoDaTemporada(t.numero),
      ratingMin: t.ratingMin,
      ratingMax: t.ratingMax,
      partidas: t.totalPartidas,
      linha: comLinha && linha ? paraOTabuleiro(comLinha.familia.nome, linha) : null,
    };
  });
}
