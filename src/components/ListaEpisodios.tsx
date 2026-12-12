"use client";

import Link from "next/link";
import { useState } from "react";
import { combina, normalizar } from "@/lib/busca";
import type { Episodio } from "@/lib/dados";
import { TabelaPartidas } from "./TabelaPartidas";

/**
 * O que a lista precisa de cada episódio. O resumo completo fica só na página do
 * episódio, para não pesar no navegador; aqui vai apenas o título.
 */
export type EpisodioNaLista = Pick<Episodio, "numero" | "linkVideo" | "partidas"> & {
  titulo?: string;
  /** Há página de resumo para este episódio. */
  temResumo: boolean;
  /** Vídeo que não é da série (ex.: live de outro canal). */
  foraDaSerie: boolean;
  faixaRating: string;
};

type Props = { temporada: number; episodios: EpisodioNaLista[] };

export function ListaEpisodios({ temporada, episodios }: Props) {
  const [busca, setBusca] = useState("");
  const termo = normalizar(busca.trim());

  const visiveis = episodios
    .map((ep) => {
      const tituloCombina = ep.titulo ? combina(ep.titulo, termo) : false;
      return {
        ...ep,
        partidas:
          !termo || tituloCombina
            ? ep.partidas
            : ep.partidas.filter((p) => combina(`${p.abertura} ${p.adversario}`, termo)),
      };
    })
    .filter((ep) => ep.partidas.length > 0);

  return (
    <>
      <label className="mt-8 block text-sm text-suave" htmlFor="busca">
        Buscar nesta temporada por abertura, adversário ou título
      </label>
      <input
        id="busca"
        type="search"
        value={busca}
        onChange={(e) => setBusca(e.target.value)}
        placeholder="Ex.: Siciliana, Ruy Lopez, nome do adversário"
        className="mt-1 w-full rounded-xl border border-borda bg-card px-4 py-3"
      />
      <p className="mt-2 text-sm text-suave" aria-live="polite">
        {visiveis.length} de {episodios.length} vídeos
      </p>

      <ol className="mt-4 space-y-6">
        {visiveis.map((ep) => (
          <li
            key={ep.linkVideo}
            id={ep.foraDaSerie ? undefined : `episodio-${ep.numero}`}
            className="cartao scroll-mt-24 p-5"
          >
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div>
                <h2 className="font-display text-xl font-semibold">
                  {ep.foraDaSerie
                    ? `Vídeo de outro canal · ${ep.titulo}`
                    : ep.titulo
                      ? `Episódio ${ep.numero} · ${ep.titulo}`
                      : `Vídeo ${ep.numero}`}
                </h2>
                {ep.faixaRating && (
                  <p className="text-sm text-suave">Rating do Krikor: {ep.faixaRating}</p>
                )}
              </div>
              <div className="flex gap-4 text-sm">
                {ep.temResumo && (
                  <Link
                    href={`/temporada/${temporada}/episodio/${ep.numero}/`}
                    className="text-destaque underline"
                  >
                    Resumo e lições
                  </Link>
                )}
                <a
                  href={ep.linkVideo}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-destaque underline"
                >
                  Assistir no YouTube
                </a>
              </div>
            </div>
            <TabelaPartidas partidas={ep.partidas} />
          </li>
        ))}
      </ol>
    </>
  );
}
