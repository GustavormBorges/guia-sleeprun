"use client";

import { useSyncExternalStore } from "react";

/**
 * Temporada escolhida na curva ("" = todas), guardada fora do React para que os cartões das
 * temporadas, na home, e o gráfico (que fica mais acima) enxerguem a mesma escolha.
 */
let atual = "";
const ouvintes = new Set<() => void>();

function assinar(ouvinte: () => void): () => void {
  ouvintes.add(ouvinte);
  return () => {
    ouvintes.delete(ouvinte);
  };
}

export function escolherTemporadaDaCurva(temporada: string): void {
  if (temporada === atual) return;
  atual = temporada;
  ouvintes.forEach((avisar) => avisar());
}

export function useTemporadaDaCurva(): [string, (temporada: string) => void] {
  const temporada = useSyncExternalStore(assinar, () => atual, () => "");
  return [temporada, escolherTemporadaDaCurva];
}
