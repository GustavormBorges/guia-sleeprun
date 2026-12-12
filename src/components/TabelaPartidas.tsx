import Link from "next/link";
import { familiaDaAbertura } from "@/lib/aberturas";
import type { Partida } from "@/lib/dados";
import { formatarTempo, linkDaPartida } from "@/lib/falas";
import { traduzirAbertura } from "@/lib/traduzirAbertura";
import { PecaDaCor, SeloResultado } from "./Selos";

export function TabelaPartidas({ partidas }: { partidas: Partida[] }) {
  return (
    <div className="mt-3 overflow-x-auto">
      <table className="w-full min-w-[40rem] text-left text-sm">
        <thead className="text-suave">
          <tr>
            <th className="py-1 pr-3 font-normal">Res.</th>
            <th className="py-1 pr-3 font-normal">Abertura</th>
            <th className="py-1 pr-3 font-normal">Adversário</th>
            <th className="py-1 pr-3 font-normal">Rating (Krikor / adv.)</th>
            <th className="py-1 pr-3 font-normal">Precisão (K / adv.)</th>
            <th className="py-1 pr-3 font-normal">Data</th>
            <th className="py-1 font-normal">Partida</th>
          </tr>
        </thead>
        <tbody>
          {partidas.map((p) => {
            const familia = familiaDaAbertura(p.abertura);
            return (
              <tr key={p.linkPartida} className="border-t border-borda">
                <td className="py-2 pr-3">
                  <span className="flex items-center gap-2">
                    <SeloResultado resultado={p.resultado} />
                    <PecaDaCor cor={p.cor} />
                  </span>
                </td>
                <td className="py-2 pr-3">
                  {traduzirAbertura(p.abertura)}
                  <Link
                    href={`/aberturas/${familia.slug}/`}
                    className="block text-xs text-suave hover:text-destaque"
                  >
                    {familia.nome}
                  </Link>
                </td>
                <td className="py-2 pr-3">{p.adversario}</td>
                <td className="py-2 pr-3 tabular-nums">
                  {p.ratingKrikor ?? "–"} / {p.ratingAdversario ?? "–"}
                </td>
                <td className="py-2 pr-3 tabular-nums">
                  {p.precisaoKrikor ?? "–"} / {p.precisaoAdversario ?? "–"}
                </td>
                <td className="py-2 pr-3 whitespace-nowrap">{p.data}</td>
                <td className="py-2">
                  <a
                    href={p.linkPartida}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-destaque underline"
                  >
                    Chess.com
                  </a>
                  {p.inicio !== undefined && (
                    <a
                      href={linkDaPartida(p.linkVideo, p.inicio)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="block whitespace-nowrap text-destaque underline"
                      title="Abre o vídeo no começo desta partida"
                    >
                      No vídeo · {formatarTempo(p.inicio)}
                    </a>
                  )}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
