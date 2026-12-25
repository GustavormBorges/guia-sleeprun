import type { Metadata } from "next";
import { Suspense } from "react";
import { BuscaGeral } from "@/components/BuscaGeral";
import { TituloDePagina } from "@/components/TituloDePagina";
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
      <TituloDePagina caderno="busca" titulo="Busca">
        <p>
          Procure por abertura, adversário ou título de episódio nas 7 temporadas e filtre por temporada, família de
          abertura, resultado e cor do Krikor. Os números de vitórias consideram só as partidas filtradas.
        </p>
      </TituloDePagina>
      {/* Altura reservada: sem ela o rodapé aparecia no alto e pulava quando a lista chegava. */}
      <div className="mt-10 min-h-svh">
        <Suspense fallback={<p className="text-suave">Carregando a busca…</p>}>
          <BuscaGeral itens={itens} familias={FAMILIAS} />
        </Suspense>
      </div>
    </>
  );
}
