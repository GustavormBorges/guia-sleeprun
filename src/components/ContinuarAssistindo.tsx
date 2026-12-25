"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { useOrdemDosVideos, useVistos } from "./useVistos";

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
  const todos = ordem.temporadas.flatMap((t) =>
    t.videos.flatMap(([, ep, resumo, ids]) => ids.map((id) => ({ id, t: t.n, ep, resumo }))),
  );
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
      <span className={`text-destaque ${className}`}>Série completa ✓</span>
    );
  const href = proximo.resumo
    ? `/temporada/${proximo.t}/episodio/${proximo.ep}/`
    : `/temporada/${proximo.t}/#episodio-${proximo.ep}`;
  return (
    <Link href={href} className={`text-destaque hover:underline ${className}`}>
      Continuar: T{proximo.t} · {proximo.ep > 0 ? `Ep ${proximo.ep}` : "vídeo extra"} →
    </Link>
  );
}
