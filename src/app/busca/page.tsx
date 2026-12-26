import type { Metadata } from "next";
import { Suspense } from "react";
import { BuscaGeral } from "@/components/BuscaGeral";
import { TituloDePagina } from "@/components/TituloDePagina";
import { FAMILIAS } from "@/lib/aberturas";
import { paraItemDaBusca, todasAsPartidas } from "@/lib/indice";
import { TEMPORADAS } from "@/lib/temporadas";
import { canonico } from "@/lib/enderecos";

export const metadata: Metadata = {
  title: "Busca",
  description: `Busque nas ${TEMPORADAS.length} temporadas por abertura, adversário, resultado ou cor.`,
  alternates: canonico("/busca/"),
};

export default function PaginaDeBusca() {
  const itens = todasAsPartidas().map(paraItemDaBusca);
  return (
    <>
      <TituloDePagina caderno="busca" titulo="Busca">
        <p>
          Por abertura, adversário ou título de episódio, nas {TEMPORADAS.length} temporadas.
        </p>
      </TituloDePagina>
      {/* Altura reservada: sem ela o rodapé aparecia no alto e pulava quando a lista chegava. */}
      <div className="mt-4 min-h-svh">
        <Suspense fallback={<p className="text-suave">Carregando a busca…</p>}>
          <BuscaGeral itens={itens} familias={FAMILIAS} />
        </Suspense>
      </div>
    </>
  );
}
