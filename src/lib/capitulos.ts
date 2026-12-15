import { carregarTemporadas, contarVideos } from "./dados";
import { estatisticasPorFamilia, todasAsPartidas } from "./indice";
import { placar, type Placar } from "./placar";
import type { Split } from "./splits";

/** O que cada capítulo (temporada) da home mostra. */
export type Capitulo = {
  temporada: number;
  primeiraData: string;
  ultimaData: string;
  segundos: number;
  partidas: number;
  videos: number;
  ratingMin: number | null;
  ratingMax: number | null;
  placar: Placar;
  /** Família mais enfrentada e quantas vezes. */
  familia: { nome: string; vezes: number } | null;
  /** Posição final e nome da linha que o hero joga para esta temporada. */
  posicao: string | null;
  linha: string | null;
};

/** Junta os dados de cada temporada com o split do hero (só no build). */
export function montarCapitulos(splits: Split[]): Capitulo[] {
  const partidas = todasAsPartidas();
  return carregarTemporadas().map((t) => {
    const daTemporada = partidas.filter((p) => p.temporada === t.numero);
    const maisEnfrentada = estatisticasPorFamilia(daTemporada)[0];
    const linha = splits.find((s) => s.temporada === t.numero)?.linha ?? null;
    return {
      temporada: t.numero,
      primeiraData: t.primeiraData,
      ultimaData: t.ultimaData,
      segundos: splits.find((s) => s.temporada === t.numero)?.segundos ?? 0,
      partidas: t.totalPartidas,
      videos: contarVideos(t.episodios),
      ratingMin: t.ratingMin,
      ratingMax: t.ratingMax,
      placar: placar(daTemporada),
      familia: maisEnfrentada
        ? { nome: maisEnfrentada.familia.nome, vezes: maisEnfrentada.partidas.length }
        : null,
      posicao: linha?.posicoes.at(-1) ?? null,
      linha: linha ? `${linha.familia} · ${linha.nome}` : null,
    };
  });
}
