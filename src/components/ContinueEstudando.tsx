"use client";

import Link from "next/link";
import { useEffect, useMemo, useState, useSyncExternalStore, type ReactNode } from "react";
import { aoMudarEstudo, estudoAgora } from "@/lib/estudo";
import type { ItemDaBusca } from "@/lib/indice";
import { carregarIndice } from "@/lib/indiceDaBusca";
import { recomendar } from "@/lib/recomendacao";
import { chaveDaPartida } from "@/lib/vistos";
import { PRIMARIO } from "./HeroSpeedrun";
import { BarraDeProgresso } from "./BarraDeProgresso";
import { DE_QUE_COR } from "./ProgressoDoEstudo";
import { LinkDaRevisao } from "./FilaDeRevisao";
import { ProximaPartida } from "./ProximaPartida";
import { useVistos } from "./useVistos";

/** Topo da home para quem já começou uma abertura: onde parou e a próxima partida. Antes disso mostra `senao`. */
export function ContinueEstudando({ senao }: { senao: ReactNode }) {
  const estudo = useSyncExternalStore(aoMudarEstudo, estudoAgora, () => null);
  const vistos = useVistos();
  const [indice, setIndice] = useState<Map<string, ItemDaBusca> | "erro" | null>(null);
  const comecou = estudo !== null;
  useEffect(() => {
    if (!comecou) return;
    let vivo = true;
    carregarIndice().then(
      (itens) => vivo && setIndice(new Map(itens.map((i) => [chaveDaPartida(i.lp), i]))),
      () => vivo && setIndice("erro"),
    );
    return () => {
      vivo = false;
    };
  }, [comecou]);
  const recomendacao = useMemo(
    () => (estudo && indice instanceof Map ? recomendar(estudo.partidas.flatMap((id) => indice.get(id) ?? []), vistos) : null),
    [estudo, indice, vistos],
  );
  if (!estudo) return senao;
  const vistas = estudo.partidas.filter((id) => vistos.has(id)).length;
  const todas = vistas === estudo.partidas.length;
  return (
    <section aria-labelledby="titulo-continue" className="max-w-md">
      <h2 id="titulo-continue" className="font-mono text-xs text-suave">
        Continue estudando
      </h2>
      <p data-retomada="home" className="mt-1 mb-2 font-display text-2xl leading-snug">
        <Link href={`${estudo.href}#partidas`} className="-my-2.5 inline-block py-2.5 hover:text-destaque hover:underline">
          {estudo.nome}
          {DE_QUE_COR[estudo.cor] && `, ${DE_QUE_COR[estudo.cor]}`}
        </Link>
      </p>
      <BarraDeProgresso vistas={vistas} total={estudo.partidas.length} />
      {/* A altura fica guardada enquanto o índice carrega, para a página não pular. */}
      <div data-retomada="home" className="mt-4 min-h-28">
        {recomendacao ? (
          <ProximaPartida recomendacao={recomendacao} comecou={vistas > 0} principal />
        ) : (
          (todas || indice !== null) && (
            <Link href={`${estudo.href}#partidas`} className={PRIMARIO}>
              {todas ? "Você viu todas: rever a lista" : "Ver as partidas"} →
            </Link>
          )
        )}
      </div>
      <div className="flex flex-wrap gap-x-6">
      <Link href="/aberturas/" className="inline-flex min-h-11 items-center font-meta text-sm text-suave underline decoration-suave/40 underline-offset-4 hover:text-foreground">
        Outra abertura
      </Link>
      <LinkDaRevisao />
      </div>
    </section>
  );
}
