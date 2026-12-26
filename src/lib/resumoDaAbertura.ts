import { faixaDeRating } from "./dados";
import { tempoDasPartidas } from "./duracao";
import { formatarHoras } from "./tempoNoVideo";
import type { PartidaNoGuia } from "./indice";
import type { Cor } from "./placar";
import { chaveDaPartida } from "./vistos";

/** O que o catálogo e o topo da abertura mostram, sempre nesta ordem. */
export type ResumoDaAbertura = {
  partidas: number;
  /** "408–2539" */
  rating: string;
  /** "41h20" */
  horas: string;
  /** A cor que o Krikor mais jogou; ausente no empate. */
  cor?: Cor;
  porcentagemDaCor: number;
  /** Partidas que dá para marcar como vistas (têm vídeo). */
  ids: string[];
};

export function resumoDaAbertura(partidas: PartidaNoGuia[]): ResumoDaAbertura {
  const tempo = tempoDasPartidas();
  const brancas = partidas.filter((p) => p.cor === "brancas").length;
  const pretas = partidas.filter((p) => p.cor === "pretas").length;
  return {
    partidas: partidas.length,
    rating: faixaDeRating({ partidas }),
    horas: formatarHoras(partidas.reduce((s, p) => s + (tempo.get(p.linkPartida) ?? 0), 0)),
    cor: brancas === pretas ? undefined : brancas > pretas ? "brancas" : "pretas",
    porcentagemDaCor: Math.round((Math.max(brancas, pretas) / Math.max(brancas + pretas, 1)) * 100),
    ids: partidas.filter((p) => p.linkVideo !== "").map((p) => chaveDaPartida(p.linkPartida)),
  };
}
