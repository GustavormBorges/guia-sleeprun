import type { Metadata } from "next";
import { Suspense } from "react";
import { BuscaGeral } from "@/components/BuscaGeral";
import { FAMILIAS } from "@/lib/aberturas";
import { paraItemDaBusca, todasAsPartidas } from "@/lib/indice";

export const metadata: Metadata = {
  title: "Busca",
  description: "Busque nas 7 temporadas por abertura, adversário, resultado ou cor.",
};

export default function PaginaDeBusca() {
  const itens = todasAsPartidas().map(paraItemDaBusca);
  return (
    <>
      <h1 className="font-display text-4xl font-semibold">Busca em todas as temporadas</h1>
      <p className="mt-3 max-w-2xl text-suave">
        Procure por abertura, adversário ou título de episódio e filtre por temporada, família de
        abertura, resultado e cor do Krikor. Os números de vitórias consideram só as partidas
        filtradas.
      </p>
      <div className="mt-8">
        <Suspense fallback={<p className="text-suave">Carregando a busca…</p>}>
          <BuscaGeral itens={itens} familias={FAMILIAS} />
        </Suspense>
      </div>
    </>
  );
}
