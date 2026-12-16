import { idDoVideo, temResumo } from "./conteudo";
import { TEMPORADAS, carregarTemporada } from "./dados";

/** [id do vídeo no YouTube, número do episódio, 1 se tem página de resumo] */
export type VideoDaOrdem = [string, number, 0 | 1];
export type OrdemDosVideos = {
  versao: 1;
  temporadas: { n: number; videos: VideoDaOrdem[] }[];
};

/**
 * Todos os vídeos do site numa ordem fixa (temporada por temporada, na ordem da planilha).
 * É a base do "já vi" e do código de transferência: vídeos novos entram no fim da sua temporada,
 * e como a T7 é a última, códigos antigos continuam valendo.
 */
export function ordemDosVideos(): OrdemDosVideos {
  return {
    versao: 1,
    temporadas: TEMPORADAS.map((n) => {
      const vistos = new Set<string>();
      const videos: VideoDaOrdem[] = [];
      for (const ep of carregarTemporada(n).episodios) {
        const id = idDoVideo(ep.linkVideo);
        if (!id || vistos.has(id)) continue;
        vistos.add(id);
        videos.push([id, ep.numero, temResumo(ep.conteudo) ? 1 : 0]);
      }
      return { n, videos };
    }),
  };
}
