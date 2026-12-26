import { readFileSync } from "node:fs";
import path from "node:path";
import { idDoVideo, temResumo } from "./conteudo";
import { TEMPORADAS, carregarTemporada } from "./dados";
import { chaveDaPartida } from "./vistos";

/** [id do vídeo no YouTube, número do episódio, 1 se tem página de resumo, ids das partidas] */
export type VideoDaOrdem = [string, number, 0 | 1, string[]];
export type OrdemDosVideos = {
  versao: 2;
  temporadas: { n: number; videos: VideoDaOrdem[] }[];
  /** Partidas que entraram depois: vão no fim do código de transferência, para não deslocar as outras. */
  novas: string[];
};

/** Partidas que ganharam vídeo quando já havia códigos por aí. `scripts/episodio-novo.py` acrescenta no fim; nunca mude a ordem. */
const NOVAS = JSON.parse(readFileSync(path.join(process.cwd(), "dados", "partidas-novas.json"), "utf-8")) as string[];

/**
 * Todos os vídeos e partidas numa ordem fixa (temporada por temporada, na ordem da planilha).
 * É a base do "já vi" e do código de transferência. Partida que entra depois, em qualquer temporada,
 * tem de ir em `NOVAS`.
 */
export function ordemDosVideos(): OrdemDosVideos {
  return {
    versao: 2,
    novas: NOVAS,
    temporadas: TEMPORADAS.map((n) => {
      const porId = new Map<string, VideoDaOrdem>();
      const videos: VideoDaOrdem[] = [];
      for (const ep of carregarTemporada(n).episodios) {
        const id = idDoVideo(ep.linkVideo);
        if (!id) continue;
        let video = porId.get(id);
        if (!video) {
          video = [id, ep.numero, temResumo(ep.conteudo) ? 1 : 0, []];
          porId.set(id, video);
          videos.push(video);
        }
        video[3].push(...ep.partidas.map((p) => chaveDaPartida(p.linkPartida)));
      }
      return { n, videos };
    }),
  };
}
