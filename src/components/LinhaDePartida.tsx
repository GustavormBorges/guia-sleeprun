import Link from "next/link";
import { formatarTempo, linkDaPartida } from "@/lib/falas";
import type { ItemDaBusca } from "@/lib/indice";
import type { Cor, Resultado } from "@/lib/placar";
import { PecaDaCor, SeloResultado } from "./Selos";

const COR: Record<string, Cor> = { b: "brancas", p: "pretas" };
const RESULTADO: Record<string, Resultado> = { v: "vitoria", d: "derrota", e: "empate" };

/** Onde está o episódio no site: a página de resumo, se houver, ou a lista da temporada. */
export function hrefDoEpisodio(item: Pick<ItemDaBusca, "t" | "e" | "rs" | "fs">): string {
  if (item.rs) return `/temporada/${item.t}/episodio/${item.e}/`;
  return item.fs ? `/temporada/${item.t}/` : `/temporada/${item.t}/#episodio-${item.e}`;
}

export function LinhaDePartida({
  item,
  semEpisodio = false,
}: {
  item: ItemDaBusca;
  /** Na página do próprio episódio, a linha com o nome do episódio é redundante. */
  semEpisodio?: boolean;
}) {
  const onde = item.fs ? "Vídeo de outro canal" : `Temporada ${item.t} · Episódio ${item.e}`;
  return (
    <li className="cartao grid gap-x-4 gap-y-1 p-4 sm:grid-cols-[auto_1fr_auto] sm:items-center">
      <div className="flex items-center gap-2.5">
        <SeloResultado resultado={item.r ? RESULTADO[item.r] : undefined} />
        <PecaDaCor cor={item.c ? COR[item.c] : undefined} />
      </div>
      <div className="min-w-0">
        <p className="font-medium">{item.a}</p>
        <p className="text-sm text-suave">
          contra {item.v}
          {item.ra !== null && ` (${item.ra})`} · {item.d}
        </p>
        {!semEpisodio && (
          <p className="mt-0.5 text-sm text-suave">
            <Link href={hrefDoEpisodio(item)} className="hover:text-destaque hover:underline">
              {onde}
              {item.ti && ` · ${item.ti}`}
            </Link>
          </p>
        )}
      </div>
      <div className="flex items-center gap-4 text-sm sm:flex-col sm:items-end sm:gap-1">
        <span className="text-suave">
          Rating <span className="text-foreground">{item.rk ?? "–"}</span>
          {item.pk !== null && (
            <>
              {" "}
              · Precisão <span className="text-foreground">{item.pk}</span>
            </>
          )}
        </span>
        <a
          href={item.lp}
          target="_blank"
          rel="noopener noreferrer"
          className="text-destaque underline"
        >
          Ver no Chess.com
        </a>
        {item.vi !== undefined && item.ini !== undefined && (
          <a
            href={linkDaPartida(`https://www.youtube.com/watch?v=${item.vi}`, item.ini)}
            target="_blank"
            rel="noopener noreferrer"
            className="whitespace-nowrap text-destaque underline"
            title="Abre o vídeo no começo desta partida"
          >
            No vídeo · {formatarTempo(item.ini)}
          </a>
        )}
      </div>
    </li>
  );
}
