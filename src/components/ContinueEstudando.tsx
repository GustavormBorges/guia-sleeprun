"use client";

import Link from "next/link";
import { useSyncExternalStore, type ReactNode } from "react";
import { aoMudarEstudo, estudoAgora } from "@/lib/estudo";
import { DE_QUE_COR } from "./ProgressoDoEstudo";
import { useVistos } from "./useVistos";

/** Topo da home para quem já começou uma abertura: onde parou e o caminho de volta. Antes disso mostra `senao`. */
export function ContinueEstudando({ senao }: { senao: ReactNode }) {
  const estudo = useSyncExternalStore(aoMudarEstudo, estudoAgora, () => null);
  const vistos = useVistos();
  if (!estudo) return senao;
  const vistas = estudo.partidas.filter((id) => vistos.has(id)).length;
  const acabou = vistas === estudo.partidas.length;
  return (
    <section aria-labelledby="titulo-continue" className="max-w-2xl">
      <h2 id="titulo-continue" className="font-mono text-xs tracking-widest text-destaque uppercase">
        Continue estudando
      </h2>
      <p className="mt-1 text-lg leading-snug">
        {estudo.nome}
        {DE_QUE_COR[estudo.cor] && `, ${DE_QUE_COR[estudo.cor]}`}
        <span className="block font-mono text-sm text-suave">
          {vistas} de {estudo.partidas.length} vistas
        </span>
      </p>
      <Link
        href={`${estudo.href}#partidas`}
        className="inline-flex min-h-11 items-center underline decoration-destaque underline-offset-4 hover:text-destaque"
      >
        {acabou ? "Você viu todas: rever a lista" : "Ver a próxima partida"} →
      </Link>
    </section>
  );
}
