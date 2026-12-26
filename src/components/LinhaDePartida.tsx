"use client";

import type { ReactNode } from "react";
import type { SituacaoNoVideo } from "@/lib/dados";
import { formatarTempo, linkDaPartida } from "@/lib/tempoNoVideo";
import { lancesEmPortugues } from "@/lib/traduzirAbertura";
import type { PartidaDaLista } from "@/lib/videosDaLista";
import { chaveDaPartida } from "@/lib/vistos";
import { CarimboVisto } from "./CarimboVisto";
import { PecaDaCor } from "./Selos";
import { useRevisar } from "./useRevisar";

/** O vídeo da partida: abre no minuto dela, no começo do vídeo, ou avisa que ele não a mostra. */
export function BotaoDoVideo({ linkVideo, inicio, situacao, analise, principal }: { linkVideo: string; inicio?: number; situacao?: SituacaoNoVideo; analise?: boolean; /** A ação da tela: grande e por extenso. */ principal?: boolean }) {
  if (situacao === "nao-aparece") return <span className="max-w-28 text-right text-xs whitespace-normal text-suave sm:max-w-none">Partida não aparece no vídeo</span>;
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
      data-video
      href={inicio === undefined ? linkVideo : linkDaPartida(linkVideo, inicio)}
      target="_blank"
      rel="noopener noreferrer"
      // 44 px de toque; o botão desenhado dentro é menor, para a lista não virar uma parede dourada.
      className="group/play inline-flex min-h-11 min-w-11 items-center"
      title={dica}
      aria-label={tempo ? `▶ ${tempo}${analise ? " análise" : ""}: abre no YouTube. ${dica}` : `▶ Vídeo: abre no YouTube. ${dica}`}
    >
      <span className={`inline-flex items-center justify-center gap-1.5 rounded-sm bg-destaque font-semibold text-sobre-destaque transition-colors group-hover/play:bg-foreground ${principal ? "h-12 px-6 text-base" : "h-8 min-w-[4.75rem] px-2.5 text-[13px]"}`}>
        <span aria-hidden="true" className="text-[10px]">▶</span>
        {principal && (tempo ? "Assistir em " : "Assistir ao ")}
        {tempo ?? (principal ? "vídeo" : "Vídeo")}
        {analise && " · análise"}
      </span>
    </a>
  );
}

/**
 * A linha de partida do site: cor do Krikor, abertura e, à direita, Chess.com, visto, revisão e o play no minuto.
 * `detalhe` traz rating e data quando o episódio tem uma partida só; o adversário não aparece (continua nos dados,
 * para a busca).
 */
export function LinhaDePartida({ partida: p, detalhe }: { partida: PartidaDaLista; detalhe?: ReactNode }) {
  const id = chaveDaPartida(p.linkPartida);
  const { botao, opcoes } = useRevisar(id);
  return (
    <li data-linha-de-revisao className="grid grid-cols-[auto_1fr_auto] items-center gap-x-2 pt-2 pb-0.5 sm:pt-0.5 sm:grid-cols-[auto_1fr_auto_auto] sm:gap-x-4">
      <span className="flex w-8 items-center sm:w-auto">
        <PecaDaCor cor={p.cor} />
      </span>
      <p className="flex min-w-0 flex-wrap items-baseline gap-x-3 text-[15px] leading-snug">
        {lancesEmPortugues(p.abertura)}
        {detalhe}
      </p>
      <span className="col-span-2 col-start-1 row-start-2 flex items-center gap-x-4 font-meta text-[13px] whitespace-nowrap sm:col-span-1 sm:col-start-3 sm:row-start-1">
        <a
          href={p.linkPartida}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex min-h-11 items-center text-suave transition-colors hover:text-foreground hover:underline"
        >
          Chess.com
        </a>
        {p.linkVideo && <CarimboVisto id={id} className="sm:w-[4.75rem]" />}
        {/* No computador a coluna existe mesmo sem o botão, para as linhas ficarem alinhadas. */}
        {p.linkVideo && <span className="sm:w-16">{botao}</span>}
      </span>
      <span className="col-start-3 row-span-2 row-start-1 flex justify-end font-meta whitespace-nowrap sm:col-start-4 sm:row-span-1">
        {p.linkVideo && <BotaoDoVideo linkVideo={p.linkVideo} inicio={p.inicio} situacao={p.situacao} analise={p.analise} />}
      </span>
      {p.linkVideo && <div className="col-span-full sm:col-start-2">{opcoes}</div>}
    </li>
  );
}
