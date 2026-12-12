/** Partes puras do resultado (sem leitura de arquivo), que também rodam no navegador. */

export type Cor = "brancas" | "pretas";
export type Resultado = "vitoria" | "derrota" | "empate";

export type Placar = { vitorias: number; derrotas: number; empates: number; total: number };

export function placar(partidas: Array<{ resultado?: Resultado }>): Placar {
  const p = { vitorias: 0, derrotas: 0, empates: 0, total: 0 };
  for (const { resultado } of partidas) {
    if (resultado === "vitoria") p.vitorias++;
    else if (resultado === "derrota") p.derrotas++;
    else if (resultado === "empate") p.empates++;
    else continue;
    p.total++;
  }
  return p;
}

/** "1 derrota", "2 derrotas". */
export const plural = (n: number, um: string, varios: string) => `${n} ${n === 1 ? um : varios}`;

/** "225 vitórias, 0 empates e 1 derrota". */
export function descreverPlacar(p: Placar): string {
  return `${plural(p.vitorias, "vitória", "vitórias")}, ${plural(p.empates, "empate", "empates")} e ${plural(p.derrotas, "derrota", "derrotas")}`;
}

/** Aproveitamento em % (vitória vale 1, empate 0,5); null se não houver resultados. */
export function aproveitamento(p: Placar): number | null {
  return p.total === 0 ? null : Math.round(((p.vitorias + p.empates / 2) / p.total) * 100);
}
