"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { origemDe, pedirRestauracao, rotuloDaOrigem, type Origem } from "@/lib/rotas";

type Props = {
  temporada: number;
  /** Caminho desta página, para não oferecer "voltar" para ela mesma. */
  rota: string;
  /** Link da temporada que já leva até este episódio na lista. */
  hrefDaTemporada: string;
};

const ESTILO = "inline-flex min-h-11 items-center font-meta text-sm text-suave hover:text-foreground";

/**
 * Links do topo do episódio: "← Voltar para a busca" (se a pessoa veio de uma lista, com os mesmos
 * filtros e a mesma rolagem) e sempre "← Temporada N".
 */
export function VoltarDoEpisodio({ temporada, rota, hrefDaTemporada }: Props) {
  const [origem, setOrigem] = useState<Origem | null>(null);
  useEffect(() => {
    // sessionStorage só existe no navegador; por isso a origem é lida depois da primeira pintura.
    // eslint-disable-next-line react-hooks/set-state-in-effect -- leitura de fonte externa que só existe no cliente
    setOrigem(origemDe(rota));
  }, [rota]);

  const daTemporada = origem && origem.rota === `/temporada/${temporada}/`;
  return (
    <nav aria-label="Voltar" className="flex flex-wrap gap-x-5 gap-y-1">
      {origem && !daTemporada && (
        <Link href={origem.href} onClick={pedirRestauracao} className={`${ESTILO} text-foreground`}>
          ← Voltar para {rotuloDaOrigem(origem.rota)}
        </Link>
      )}
      <Link
        href={daTemporada ? origem.href : hrefDaTemporada}
        onClick={daTemporada ? pedirRestauracao : undefined}
        className={ESTILO}
      >
        ← Temporada {temporada}
      </Link>
    </nav>
  );
}
