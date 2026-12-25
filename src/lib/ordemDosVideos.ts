import { idDoVideo, temResumo } from "./conteudo";
import { TEMPORADAS, carregarTemporada } from "./dados";
import { chaveDaPartida } from "./vistos";

/** [id do vídeo no YouTube, número do episódio, 1 se tem página de resumo, ids das partidas] */
export type VideoDaOrdem = [string, number, 0 | 1, string[]];
export type OrdemDosVideos = {
  versao: 2;
  temporadas: { n: number; videos: VideoDaOrdem[] }[];
};

/**
 * Todos os vídeos e partidas numa ordem fixa (temporada por temporada, na ordem da planilha).
 * É a base do "já vi" e do código de transferência: vídeos novos entram no fim da sua temporada,
 * e como a T7 é a última, códigos antigos continuam valendo.
 * shortcut: partida incluída no meio da planilha desloca os códigos já gerados; se isso acontecer, versionar a ordem.
 */
export function ordemDosVideos(): OrdemDosVideos {
  return {
    versao: 2,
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
