"use client";

import { useState } from "react";
import type { Episodio } from "@/lib/dados";

function normalizar(texto: string): string {
  return texto
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase();
}

export function ListaEpisodios({ episodios }: { episodios: Episodio[] }) {
  const [busca, setBusca] = useState("");
  const termo = normalizar(busca.trim());

  const visiveis = episodios
    .map((ep) => ({
      ...ep,
      partidas: termo
        ? ep.partidas.filter((p) =>
            normalizar(`${p.abertura} ${p.adversario}`).includes(termo),
          )
        : ep.partidas,
    }))
    .filter((ep) => ep.partidas.length > 0);

  return (
    <>
      <label className="mt-6 block text-sm text-suave" htmlFor="busca">
        Buscar por abertura ou adversário
      </label>
      <input
        id="busca"
        type="search"
        value={busca}
        onChange={(e) => setBusca(e.target.value)}
        placeholder="Ex.: Siciliana, Ruy Lopez, nome do adversário"
        className="mt-1 w-full rounded-md border border-borda bg-card px-3 py-2"
      />
      <p className="mt-2 text-sm text-suave" aria-live="polite">
        {visiveis.length} de {episodios.length} vídeos
      </p>

      <ol className="mt-4 space-y-6">
        {visiveis.map((ep) => (
          <li key={ep.linkVideo} className="rounded-lg border border-borda bg-card p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-semibold">Vídeo {ep.numero}</h2>
              <a
                href={ep.linkVideo}
                target="_blank"
                rel="noopener noreferrer"
                className="text-sm text-destaque underline"
              >
                Assistir no YouTube
              </a>
            </div>
            <div className="mt-3 overflow-x-auto">
              <table className="w-full min-w-[34rem] text-left text-sm">
                <thead className="text-suave">
                  <tr>
                    <th className="py-1 pr-3 font-normal">Abertura</th>
                    <th className="py-1 pr-3 font-normal">Adversário</th>
                    <th className="py-1 pr-3 font-normal">Rating (Krikor / adv.)</th>
                    <th className="py-1 pr-3 font-normal">Precisão (K / adv.)</th>
                    <th className="py-1 pr-3 font-normal">Data</th>
                    <th className="py-1 font-normal">Partida</th>
                  </tr>
                </thead>
                <tbody>
                  {ep.partidas.map((p) => (
                    <tr key={p.linkPartida} className="border-t border-borda">
                      <td className="py-2 pr-3">{p.abertura}</td>
                      <td className="py-2 pr-3">{p.adversario}</td>
                      <td className="py-2 pr-3">
                        {p.ratingKrikor ?? "–"} / {p.ratingAdversario ?? "–"}
                      </td>
                      <td className="py-2 pr-3">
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
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </li>
        ))}
      </ol>
    </>
  );
}
