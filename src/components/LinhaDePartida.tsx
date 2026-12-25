import { formatarTempo, linkDaPartida } from "@/lib/tempoNoVideo";
import type { SituacaoNoVideo } from "@/lib/dados";
import type { ItemDaBusca } from "@/lib/indice";
import type { Cor } from "@/lib/placar";
import { lancesEmPortugues } from "@/lib/traduzirAbertura";
import { chaveDaPartida } from "@/lib/vistos";
import { CarimboVisto } from "./CarimboVisto";
import { PecaDaCor } from "./Selos";

const COR: Record<string, Cor> = { b: "brancas", p: "pretas" };
const LINK_SUAVE = "text-suave transition-colors hover:text-destaque";

/** O vídeo da partida: abre no minuto dela, no começo do vídeo, ou avisa que ele não a mostra. */
function BotaoDoVideo({ linkVideo, inicio, situacao }: { linkVideo: string; inicio?: number; situacao?: SituacaoNoVideo }) {
  if (situacao === "nao-aparece") return <span className="text-suave">Partida não aparece no vídeo</span>;
  const tempo = inicio === undefined ? null : formatarTempo(inicio);
  if (tempo === null && situacao !== "video-proprio" && situacao !== "em-andamento") return null;
  const dica = tempo
    ? "Abre o vídeo no começo desta partida"
    : situacao === "video-proprio"
      ? "Vídeo só desta partida"
      : "O vídeo já abre na partida";
  return (
    <a
      href={inicio === undefined ? linkVideo : linkDaPartida(linkVideo, inicio)}
      target="_blank"
      rel="noopener noreferrer"
      className="inline-flex min-h-11 items-center border border-destaque/60 px-3 text-destaque hover:border-destaque hover:bg-destaque hover:text-sobre-destaque sm:min-h-9"
      title={dica}
      aria-label={tempo ? `▶ ${tempo}: abre o vídeo no YouTube no começo desta partida` : `▶ Vídeo: abre no YouTube. ${dica}`}
    >
      ▶ {tempo ?? "Vídeo"}
    </a>
  );
}

/** Onde está o episódio no site: a página de resumo, se houver, ou a lista da temporada. */
export function hrefDoEpisodio(item: Pick<ItemDaBusca, "t" | "e" | "rs" | "fs">): string {
  if (item.rs) return `/temporada/${item.t}/episodio/${item.e}/`;
  return item.fs ? `/temporada/${item.t}/` : `/temporada/${item.t}/#episodio-${item.e}`;
}

/**
 * A linha de partida do site: cor do Krikor, abertura, rating do Krikor (quando vier), e os links do vídeo e do Chess.com à direita.
 * O adversário não aparece (continua nos dados, para a busca).
 */
export function LinhaDePartida({
  cor,
  rating,
  abertura,
  linkPartida,
  linkVideo,
  inicio,
  situacao,
  marcavel = false,
}: {
  cor?: Cor;
  /** Rating do Krikor nesta partida. */
  rating?: number | null;
  abertura: string;
  linkPartida: string;
  linkVideo?: string;
  inicio?: number;
  situacao?: SituacaoNoVideo;
  /** Mostra o carimbo "visto" (partidas que têm vídeo). */
  marcavel?: boolean;
}) {
  return (
    <li className="grid grid-cols-[auto_1fr] items-center gap-x-3 gap-y-1 py-2.5 sm:grid-cols-[auto_1fr_auto]">
      <span className="flex items-center">
        <PecaDaCor cor={cor} />
      </span>
      <div className="min-w-0">
        <p className="text-sm">{lancesEmPortugues(abertura)}</p>
      </div>
      <span className="col-start-2 flex flex-wrap items-center gap-x-4 gap-y-2 font-mono text-xs whitespace-nowrap sm:col-start-auto sm:justify-end">
        {rating != null && (
          <span title="Rating do Krikor nesta partida" className="text-foreground">
            <span className="text-suave">Rating </span>
            {rating}
          </span>
        )}
        {linkVideo && <BotaoDoVideo linkVideo={linkVideo} inicio={inicio} situacao={situacao} />}
        <a href={linkPartida} target="_blank" rel="noopener noreferrer" className={LINK_SUAVE}>
          Chess.com
        </a>
        {marcavel && <CarimboVisto id={chaveDaPartida(linkPartida)} />}
      </span>
    </li>
  );
}

/** A partida sem o nome do vídeo: ele vem no cabeçalho do grupo ou na própria página. */
export function LinhaDaBusca({ item }: { item: ItemDaBusca }) {
  return (
    <LinhaDePartida
      cor={item.c ? COR[item.c] : undefined}
      rating={item.rk}
      abertura={item.a}
      linkPartida={item.lp}
      linkVideo={item.vi && `https://www.youtube.com/watch?v=${item.vi}`}
      inicio={item.ini}
      situacao={item.si}
      marcavel={!item.sv}
    />
  );
}
