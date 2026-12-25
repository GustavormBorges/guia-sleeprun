"use client";

import { BarraDeProgresso } from "./BarraDeProgresso";
import { useOrdemDosVideos, useVistos } from "./useVistos";

/** Quanto da temporada a pessoa já viu. */
export function ProgressoDaTemporada({
  temporada,
  rotulo = "Seu progresso",
}: {
  temporada: number;
  rotulo?: string;
}) {
  const ordem = useOrdemDosVideos();
  const vistos = useVistos();
  const videos = ordem?.temporadas.find((t) => t.n === temporada)?.videos ?? [];
  const partidas = videos.flatMap((v) => v[3]);
  if (partidas.length === 0) return null;
  const feitos = partidas.filter((id) => vistos.has(id)).length;
  return <BarraDeProgresso rotulo={rotulo} vistas={feitos} total={partidas.length} />;
}
