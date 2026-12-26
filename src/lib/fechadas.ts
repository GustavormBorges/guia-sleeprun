import { carregarTemporada } from "./dados";

/**
 * Só para os testes: as temporadas que não mudam mais. Os totais conferidos à mão valem para elas, e um
 * episódio novo da temporada em andamento não os quebra (essa é conferida em `temporadaAtual.test.ts`).
 */
export const FECHADAS = [1, 2, 3, 4, 5, 6, 7].map(carregarTemporada);
