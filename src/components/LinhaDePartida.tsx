import type { SituacaoNoVideo } from "@/lib/dados";
import { formatarTempo, linkDaPartida } from "@/lib/tempoNoVideo";
import { lancesEmPortugues } from "@/lib/traduzirAbertura";
import type { PartidaDaLista } from "@/lib/videosDaLista";
import { chaveDaPartida } from "@/lib/vistos";
import { CarimboVisto } from "./CarimboVisto";
import { PecaDaCor } from "./Selos";

/** O vídeo da partida: abre no minuto dela, no começo do vídeo, ou avisa que ele não a mostra. */
export function BotaoDoVideo({ linkVideo, inicio, situacao, analise }: { linkVideo: string; inicio?: number; situacao?: SituacaoNoVideo; analise?: boolean }) {
  if (situacao === "nao-aparece") return <span className="text-suave">Partida não aparece no vídeo</span>;
  const tempo = inicio === undefined ? null : formatarTempo(inicio);
  if (tempo === null && situacao !== "video-proprio" && situacao !== "em-andamento") return null;
  const dica = analise
    ? "Abre o vídeo na análise: a partida em si não foi gravada"
    : tempo
    ? "Abre o vídeo no começo desta partida"
    : situacao === "video-proprio"
      ? "Vídeo só desta partida"
      : "No vídeo, a partida já aparece em andamento";
  return (
    <a
      data-estudo
      href={inicio === undefined ? linkVideo : linkDaPartida(linkVideo, inicio)}
      target="_blank"
      rel="noopener noreferrer"
      className="inline-flex min-h-11 items-center border border-destaque/60 px-3 text-destaque hover:border-destaque hover:bg-destaque hover:text-sobre-destaque"
      title={dica}
      aria-label={tempo ? `▶ ${tempo}${analise ? " análise" : ""}: abre no YouTube. ${dica}` : `▶ Vídeo: abre no YouTube. ${dica}`}
    >
      ▶ {tempo ?? "Vídeo"}
      {analise && " · análise"}
    </a>
  );
}

/**
 * A linha de partida do site: cor do Krikor, abertura e, à direita, o vídeo no minuto, o Chess.com e o
 * carimbo de visto. O rating fica no cabeçalho do episódio; o adversário não aparece (continua nos dados,
 * para a busca).
 */
export function LinhaDePartida({ partida: p }: { partida: PartidaDaLista }) {
  return (
    <li className="grid grid-cols-[auto_1fr] items-center gap-x-3 gap-y-1 py-2.5 sm:grid-cols-[auto_1fr_auto]">
      <span className="flex items-center">
        <PecaDaCor cor={p.cor} />
      </span>
      <p className="min-w-0 text-sm">{lancesEmPortugues(p.abertura)}</p>
      <span className="col-start-2 flex flex-wrap items-center gap-x-4 gap-y-2 font-mono text-xs whitespace-nowrap sm:col-start-auto sm:justify-end">
        {p.linkVideo && <BotaoDoVideo linkVideo={p.linkVideo} inicio={p.inicio} situacao={p.situacao} analise={p.analise} />}
        <a href={p.linkPartida} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center text-suave transition-colors hover:text-destaque">
          Chess.com
        </a>
        {p.linkVideo && <CarimboVisto id={chaveDaPartida(p.linkPartida)} />}
      </span>
    </li>
  );
}
