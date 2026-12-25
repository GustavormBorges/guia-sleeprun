"use client";

import { useRef, useState } from "react";
import type { ItemDaBusca } from "@/lib/indice";
import { POR_PAGINA, rotuloDeMais, videosDosItens, type VideoDaLista } from "@/lib/videosDaLista";
import { EpisodioDaLista } from "./EpisodioDaLista";

type Props = {
  videos: VideoDaLista[];
  limite: number;
  aoMostrarMais: () => void;
  /** Mostra "T3" em cada episódio: em toda lista que não é a de uma temporada só. */
  comTemporada?: boolean;
};

/** A lista de episódios do site: a mesma em Temporadas, Aberturas, Busca e Conceitos. */
export function ListaDeVideos({ videos, limite, aoMostrarMais, comTemporada = true }: Props) {
  const lista = useRef<HTMLOListElement>(null);

  /** O botão sai do lugar (ou some): o foco vai para o primeiro episódio que entrou. */
  function mostrarMais() {
    aoMostrarMais();
    requestAnimationFrame(() => lista.current?.children[limite]?.querySelector<HTMLElement>("a, button")?.focus({ preventScroll: true }));
  }

  return (
    <>
      {/* Lista que muda com busca, filtros e ordem: fora das entradas ao rolar (ver MovimentoGlobal). */}
      <ol ref={lista} data-sem-revelar className="mt-4 divide-y divide-borda border-t border-borda">
        {videos.slice(0, limite).map((v) => (
          <EpisodioDaLista key={`${v.temporada}-${v.numero}`} video={v} comTemporada={comTemporada} />
        ))}
      </ol>
      {videos.length > limite && (
        <button
          type="button"
          onClick={mostrarMais}
          className="linha-clicavel mt-6 min-h-11 w-full cursor-pointer rounded-sm border border-borda py-3 font-meta text-sm text-suave hover:border-suave hover:text-foreground"
        >
          {rotuloDeMais(videos.length, limite)}
        </button>
      )}
    </>
  );
}

/** A mesma lista para quem não guarda a página no endereço. */
export function ListaDeItens({ itens }: { itens: ItemDaBusca[] }) {
  const [limite, setLimite] = useState(POR_PAGINA);
  return <ListaDeVideos videos={videosDosItens(itens)} limite={limite} aoMostrarMais={() => setLimite((l) => l + POR_PAGINA)} />;
}
