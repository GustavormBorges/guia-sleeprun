"use client";

import Link from "next/link";
import { useSyncExternalStore, type ReactNode } from "react";
import { aoMudarEstudo, estudoAgora } from "@/lib/estudo";
import { PRIMARIO } from "./HeroSpeedrun";
import { BarraDeProgresso } from "./BarraDeProgresso";
import { hrefDoVideo, partidasNaOrdem } from "./ContinuarAssistindo";
import { DE_QUE_COR } from "./ProgressoDoEstudo";
import { useOrdemDosVideos, useVistos } from "./useVistos";

/** Topo da home para quem já começou uma abertura: onde parou e o caminho de volta. Antes disso mostra `senao`. */
export function ContinueEstudando({ senao }: { senao: ReactNode }) {
  const estudo = useSyncExternalStore(aoMudarEstudo, estudoAgora, () => null);
  const vistos = useVistos();
  const ordem = useOrdemDosVideos();
  if (!estudo) return senao;
  const vistas = estudo.partidas.filter((id) => vistos.has(id)).length;
  const proxima = estudo.partidas.find((id) => !vistos.has(id));
  const episodio = ordem && partidasNaOrdem(ordem).find((p) => p.id === proxima);
  return (
    <section aria-labelledby="titulo-continue" className="max-w-md">
      <h2 id="titulo-continue" className="font-mono text-xs text-suave">
        Continue estudando
      </h2>
      <p className="mt-1 mb-2 font-display text-2xl leading-snug">
        <Link href={`${estudo.href}#partidas`} className="-my-2.5 inline-block py-2.5 hover:text-destaque hover:underline">
          {estudo.nome}
          {DE_QUE_COR[estudo.cor] && `, ${DE_QUE_COR[estudo.cor]}`}
        </Link>
      </p>
      <BarraDeProgresso vistas={vistas} total={estudo.partidas.length} />
      <div className="mt-4 flex flex-wrap items-center gap-x-6 gap-y-1">
      <Link
        href={episodio ? hrefDoVideo(episodio) : `${estudo.href}#partidas`}
        className={PRIMARIO}
      >
        {episodio ? `Próximo: T${episodio.t} · ${episodio.ep > 0 ? `Ep ${episodio.ep}` : "vídeo extra"}` : proxima ? "Ver as partidas" : "Você viu todas: rever a lista"} →
      </Link>
      <Link href="/aberturas/" className="inline-flex min-h-11 items-center font-meta text-sm text-suave underline decoration-suave/40 underline-offset-4 hover:text-foreground">
        Outra abertura
      </Link>
      </div>
    </section>
  );
}
