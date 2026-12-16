"use client";

import Link from "next/link";
import { useOrdemDosVideos, useVistos } from "./useVistos";

/** "42 de 206 vistos" com barra dourada, contando só os vídeos desta temporada. */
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
  if (videos.length === 0) return null;
  const feitos = videos.filter(([id]) => vistos.has(id)).length;
  return (
    <div className="font-mono text-xs text-suave">
      <div className="flex items-baseline justify-between gap-4">
        <span className="tracking-widest uppercase">{rotulo}</span>
        <span>
          <span className={feitos > 0 ? "text-destaque" : ""}>{feitos}</span> de{" "}
          {videos.length} vistos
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
        aria-label={`Temporada ${temporada}: ${feitos} de ${videos.length} vídeos vistos`}
        aria-valuemin={0}
        aria-valuemax={videos.length}
        aria-valuenow={feitos}
      >
        <div
          className="h-full bg-destaque transition-[width] duration-500"
          style={{ width: `${(feitos / videos.length) * 100}%` }}
        />
      </div>
    </div>
  );
}
