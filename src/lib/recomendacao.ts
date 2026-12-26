// A próxima partida a assistir na abertura que a pessoa estuda. Usada na home e na página da abertura,
// para as duas dizerem sempre a mesma coisa.

import { idDaVariacao } from "./busca";
import type { ItemDaBusca } from "./indice";
import { SISTEMAS, sistemaDaAbertura } from "./sistemas";
import { lancesEmPortugues } from "./traduzirAbertura";
import { chaveDaPartida } from "./vistos";

export type Recomendacao = {
  proxima: ItemDaBusca;
  /** Nome do capítulo dela. */
  capitulo: string;
  /** Partidas do capítulo que ainda não foram vistas, contando a próxima. */
  faltam: number;
};

/** O capítulo da partida: o sistema dela ou, em família sem sistemas, a variação. */
export function capituloDaPartida(i: Pick<ItemDaBusca, "f" | "ao" | "a">): { id: string; nome: string } {
  if (SISTEMAS[i.f]) return sistemaDaAbertura(i.f, i.ao) ?? { id: "outras", nome: "Outras linhas" };
  return { id: idDaVariacao(i.a), nome: lancesEmPortugues(i.a) };
}

/**
 * `itens` são as partidas do estudo com vídeo, na ordem da lista. Continua no capítulo da última partida vista;
 * quando ele acaba (ou nada foi visto), segue a ordem da lista. Null quando todas foram vistas.
 */
export function recomendar(itens: ItemDaBusca[], vistos: ReadonlySet<string>): Recomendacao | null {
  const pendentes = itens.filter((i) => !vistos.has(chaveDaPartida(i.lp)));
  if (pendentes.length === 0) return null;
  const doId = new Map(itens.map((i) => [chaveDaPartida(i.lp), i]));
  // O conjunto guarda a ordem em que a pessoa marcou.
  const ultima = [...vistos].reverse().find((id) => doId.has(id));
  const atual = ultima && capituloDaPartida(doId.get(ultima)!).id;
  const proxima = pendentes.find((i) => capituloDaPartida(i).id === atual) ?? pendentes[0];
  const capitulo = capituloDaPartida(proxima);
  return { proxima, capitulo: capitulo.nome, faltam: pendentes.filter((i) => capituloDaPartida(i).id === capitulo.id).length };
}
