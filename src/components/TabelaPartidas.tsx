import type { Partida } from "@/lib/dados";
import { formatarTempo, linkDaPartida } from "@/lib/falas";
import { traduzirAbertura } from "@/lib/traduzirAbertura";
import { PecaDaCor, SeloResultado } from "./Selos";

const LINK_SUAVE = "text-suave transition-colors hover:text-destaque";

/** Uma linha por partida: resultado e cor, abertura e adversário, ratings e os links. */
export function TabelaPartidas({ partidas }: { partidas: Partida[] }) {
  return (
    <ul className="mt-3 divide-y divide-borda/60">
      {partidas.map((p) => (
        <li
          key={p.linkPartida}
          className="grid grid-cols-[auto_1fr] items-center gap-x-3 gap-y-1 py-2.5 sm:grid-cols-[auto_1fr_auto_auto]"
        >
          <span className="flex items-center gap-2">
            <SeloResultado resultado={p.resultado} />
            <PecaDaCor cor={p.cor} />
          </span>
          <div className="min-w-0">
            <p className="text-sm">{traduzirAbertura(p.abertura)}</p>
            <p className="text-xs text-suave">contra {p.adversario}</p>
          </div>
          <span
            className="col-start-2 text-sm text-suave tabular-nums sm:col-start-auto sm:text-right"
            title="Rating do Krikor × rating do adversário"
          >
            {p.ratingKrikor ?? "–"} × {p.ratingAdversario ?? "–"}
          </span>
          <span className="col-start-2 flex items-center gap-4 text-sm whitespace-nowrap sm:col-start-auto sm:justify-end">
            {p.inicio !== undefined && (
              <a
                href={linkDaPartida(p.linkVideo, p.inicio)}
                target="_blank"
                rel="noopener noreferrer"
                className="text-destaque hover:underline"
                title="Abre o vídeo no começo desta partida"
              >
                No vídeo · {formatarTempo(p.inicio)}
              </a>
            )}
            <a href={p.linkPartida} target="_blank" rel="noopener noreferrer" className={LINK_SUAVE}>
              Chess.com
            </a>
          </span>
        </li>
      ))}
    </ul>
  );
}
