"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import type { OrdemDosVideos } from "@/lib/ordemDosVideos";
import { useOrdemDosVideos, useVistos } from "./useVistos";

/** As partidas da série em ordem, com o episódio de cada uma. */
const partidasNaOrdem = (ordem: OrdemDosVideos) =>
  ordem.temporadas.flatMap((t) => t.videos.flatMap(([, ep, resumo, ids]) => ids.map((id) => ({ id, t: t.n, ep, resumo }))));

/** Onde está o episódio no site: a página de resumo, se houver, ou o lugar dele na lista da temporada. */
const hrefDoVideo = (v: { t: number; ep: number; resumo: 0 | 1 }) =>
  v.resumo ? `/temporada/${v.t}/episodio/${v.ep}/` : `/temporada/${v.t}/#episodio-${v.ep}`;

/**
 * "Continuar: T3 · Ep 43": o primeiro vídeo com partida não vista depois da última vista (na ordem da série).
 * Só aparece para quem já marcou alguma partida neste navegador; antes disso mostra `senao`.
 */
export function ContinuarAssistindo({
  className = "",
  senao = null,
}: {
  className?: string;
  senao?: ReactNode;
}) {
  const ordem = useOrdemDosVideos();
  const vistos = useVistos();
  if (!ordem || vistos.size === 0) return senao;
  const todos = partidasNaOrdem(ordem);
  let ultimo = -1;
  todos.forEach((v, i) => {
    if (vistos.has(v.id)) ultimo = i;
  });
  if (ultimo === -1) return senao;
  const proximo =
    todos.slice(ultimo + 1).find((v) => !vistos.has(v.id)) ??
    todos.find((v) => !vistos.has(v.id));
  if (!proximo)
    return (
      <span className={`font-meta text-sm text-suave ${className}`}>Série completa ✓</span>
    );
  return (
    <Link data-retomada="serie" href={hrefDoVideo(proximo)} className={`inline-flex min-h-11 items-center font-meta text-sm text-suave underline decoration-suave/40 underline-offset-4 hover:text-foreground ${className}`}>
      Continuar: T{proximo.t} · {proximo.ep > 0 ? `Ep ${proximo.ep}` : "vídeo extra"} →
    </Link>
  );
}
