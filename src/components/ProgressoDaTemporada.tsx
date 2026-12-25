"use client";

import Link from "next/link";
import { useOrdemDosVideos, useVistos } from "./useVistos";

/** "42 de 206 vistas" com barra dourada, contando só as partidas desta temporada. */
export function ProgressoDaTemporada({
  temporada,
  comLink = false,
  rotulo = "Seu progresso",
}: {
  temporada: number;
  comLink?: boolean;
  rotulo?: string;
}) {
  const ordem = useOrdemDosVideos();
  const vistos = useVistos();
  const videos = ordem?.temporadas.find((t) => t.n === temporada)?.videos ?? [];
  const partidas = videos.flatMap((v) => v[3]);
  if (partidas.length === 0) return null;
  const feitos = partidas.filter((id) => vistos.has(id)).length;
  return (
    <div className="font-mono text-xs text-suave">
      <div className="flex items-baseline justify-between gap-4">
        <span className="tracking-widest uppercase">{rotulo}</span>
        <span>
          <span className={feitos > 0 ? "text-destaque" : ""}>{feitos}</span> de{" "}
          {partidas.length} partidas vistas
          {comLink && (
            <>
              {" · "}
              <Link
                href="/progresso/"
                className="underline decoration-suave/50 underline-offset-2 hover:text-foreground"
              >
                levar pra outro aparelho
              </Link>
            </>
          )}
        </span>
      </div>
      <div
        className="mt-2 h-1.5 bg-borda"
        role="progressbar"
        aria-label={`Temporada ${temporada}: ${feitos} de ${partidas.length} partidas vistas`}
        aria-valuemin={0}
        aria-valuemax={partidas.length}
        aria-valuenow={feitos}
      >
        <div
          className="h-full bg-destaque transition-[width] duration-500"
          style={{ width: `${(feitos / partidas.length) * 100}%` }}
        />
      </div>
    </div>
  );
}
