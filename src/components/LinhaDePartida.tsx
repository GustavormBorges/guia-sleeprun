import Link from "next/link";
import type { ReactNode } from "react";
import { formatarTempo, linkDaPartida } from "@/lib/tempoNoVideo";
import type { ItemDaBusca } from "@/lib/indice";
import type { Cor } from "@/lib/placar";
import { PecaDaCor } from "./Selos";

const COR: Record<string, Cor> = { b: "brancas", p: "pretas" };
const LINK_SUAVE = "text-suave transition-colors hover:text-destaque";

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
  children,
}: {
  cor?: Cor;
  /** Rating do Krikor nesta partida. */
  rating?: number | null;
  abertura: string;
  linkPartida: string;
  linkVideo?: string;
  inicio?: number;
  /** Linha extra abaixo da abertura (ex.: o episódio, nas buscas). */
  children?: ReactNode;
}) {
  return (
    <li className="grid grid-cols-[auto_1fr] items-center gap-x-3 gap-y-1 py-2.5 sm:grid-cols-[auto_1fr_auto]">
      <span className="flex items-center">
        <PecaDaCor cor={cor} />
      </span>
      <div className="min-w-0">
        <p className="text-sm">{abertura}</p>
        {children}
      </div>
      <span className="col-start-2 flex items-center gap-4 font-mono text-xs whitespace-nowrap sm:col-start-auto sm:justify-end">
        {rating != null && (
          <span title="Rating do Krikor nesta partida" className="text-foreground">
            <span className="text-suave">Rating </span>
            {rating}
          </span>
        )}
        {linkVideo && inicio !== undefined && (
          <a
            href={linkDaPartida(linkVideo, inicio)}
            target="_blank"
            rel="noopener noreferrer"
            className="text-destaque hover:underline"
            title="Abre o vídeo no começo desta partida"
            aria-label={`No vídeo, a partir de ${formatarTempo(inicio)}`}
          >
            ▶ {formatarTempo(inicio)}
          </a>
        )}
        <a href={linkPartida} target="_blank" rel="noopener noreferrer" className={LINK_SUAVE}>
          Chess.com
        </a>
      </span>
    </li>
  );
}

/** A mesma linha a partir de um item da busca, com o link do episódio (exceto na página dele). */
export function LinhaDaBusca({ item, semEpisodio = false }: { item: ItemDaBusca; semEpisodio?: boolean }) {
  return (
    <LinhaDePartida
      cor={item.c ? COR[item.c] : undefined}
      rating={item.rk}
      abertura={item.a}
      linkPartida={item.lp}
      linkVideo={item.vi && `https://www.youtube.com/watch?v=${item.vi}`}
      inicio={item.ini}
    >
      {!semEpisodio && (
        <p className="text-xs text-suave">
          <Link href={hrefDoEpisodio(item)} className="hover:text-destaque hover:underline">
            {item.fs ? "Vídeo de outro canal" : `Temporada ${item.t} · Episódio ${item.e}`}
            {item.ti && ` · ${item.ti}`}
          </Link>
        </p>
      )}
    </LinhaDePartida>
  );
}
