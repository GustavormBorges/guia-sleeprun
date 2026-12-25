"use client";

import Link from "next/link";
import { useEffect, useMemo, useState, type ReactNode } from "react";
import { normalizar } from "@/lib/busca";
import { buscarPartidas, type ResultadoDaBusca } from "@/lib/buscaPorAbertura";
import type { ItemDaBusca } from "@/lib/indice";
import { plural } from "@/lib/placar";
import { CaminhoDaBusca, nomeDaAbertura } from "./CaminhoDaBusca";

let indice: Promise<ItemDaBusca[]> | null = null;

/** O índice das 7 temporadas, baixado uma vez por visita e só quando a pessoa busca. */
function carregarIndice(): Promise<ItemDaBusca[]> {
  indice ??= fetch(`${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}/busca.json`).then((r) => {
    if (!r.ok) throw new Error(String(r.status));
    return r.json() as Promise<ItemDaBusca[]>;
  });
  indice.catch(() => (indice = null));
  return indice;
}

export type BuscaNaTemporada = {
  estado: "parada" | "carregando" | "erro" | "pronta";
  itens: ItemDaBusca[];
  resultado: ResultadoDaBusca | null;
  /** Links das partidas desta temporada que a busca achou; null quando ela não filtra. */
  daTemporada: ReadonlySet<string> | null;
  tentarDeNovo: () => void;
};

/**
 * A busca da temporada é a busca geral recortada: reconhece o termo com as 1546 partidas, senão uma
 * abertura que não apareceu nesta temporada viraria texto livre e a soma das 7 não bateria.
 */
export function useBuscaDaTemporada(temporada: number, busca: string, textoLivre: boolean): BuscaNaTemporada {
  const [itens, setItens] = useState<ItemDaBusca[]>([]);
  const [falhou, setFalhou] = useState(false);
  const buscando = normalizar(busca) !== "";
  const falta = buscando && !falhou && itens.length === 0;
  useEffect(() => {
    if (!falta) return;
    let vale = true;
    carregarIndice().then(
      (lista) => vale && setItens(lista),
      () => vale && setFalhou(true),
    );
    return () => {
      vale = false;
    };
  }, [falta]);

  const resultado = useMemo(
    () => (buscando && itens.length > 0 ? buscarPartidas(busca, itens, textoLivre) : null),
    [buscando, busca, itens, textoLivre],
  );
  const daTemporada = useMemo(
    () => resultado && new Set(resultado.itens.filter((i) => i.t === temporada).map((i) => i.lp)),
    [resultado, temporada],
  );
  const estado = !buscando ? "parada" : resultado ? "pronta" : falhou ? "erro" : "carregando";
  return { estado, itens, resultado, daTemporada, tentarDeNovo: () => setFalhou(false) };
}

const ESTILO_LINK = "cursor-pointer text-foreground underline underline-offset-4 hover:text-destaque";

type Props = {
  busca: string;
  achado: BuscaNaTemporada;
  textoLivre: boolean;
  aoMudarModo: (textoLivre: boolean) => void;
  aoBuscar: (termo: string) => void;
};

/** O que a busca entendeu, com o número desta temporada ao lado do total. */
export function CaminhoNaTemporada({ busca, achado, textoLivre, aoMudarModo, aoBuscar }: Props) {
  const { estado, itens, resultado, daTemporada, tentarDeNovo } = achado;
  if (estado === "parada") return null;
  if (estado === "carregando") return <p className="mt-5 text-sm text-suave">Carregando a busca…</p>;
  if (!resultado || !daTemporada) {
    return (
      <p className="mt-5 text-sm text-suave">
        Não deu para reconhecer aberturas agora. Buscando só por texto.{" "}
        <button type="button" onClick={tentarDeNovo} className={ESTILO_LINK}>
          Tentar de novo
        </button>
      </p>
    );
  }
  const total = resultado.itens.length;
  return (
    <>
      <CaminhoDaBusca
        busca={busca}
        itens={itens}
        reconhecida={resultado.reconhecida}
        textoLivre={textoLivre}
        aoMudarModo={aoMudarModo}
        aoBuscar={aoBuscar}
      />
      {total > 0 && (
        <p className="mt-2 text-sm text-suave">
          Nesta temporada: {plural(daTemporada.size, "partida", "partidas")}.{" "}
          <Link href={enderecoNaGeral(busca, textoLivre)} className={ESTILO_LINK}>
            Nas 7 temporadas: {total}
          </Link>
        </p>
      )}
    </>
  );
}

const enderecoNaGeral = (busca: string, textoLivre: boolean) =>
  `/busca/?q=${encodeURIComponent(busca.trim())}${textoLivre ? "&modo=texto" : ""}`;

/** Por que a lista ficou vazia e para onde ir. */
export function NadaNaTemporada(props: {
  temporada: number;
  busca: string;
  achado: BuscaNaTemporada;
  textoLivre: boolean;
  aoLimpar: () => void;
}) {
  const { temporada, busca, achado, textoLivre, aoLimpar } = props;
  const { resultado, daTemporada } = achado;
  const nome = resultado?.abertura && nomeDaAbertura(busca, resultado.abertura);
  let texto: ReactNode;
  if (resultado && daTemporada?.size === 0) {
    const nasOutras = resultado.itens.length;
    texto = (
      <>
        {nome ? `Nenhuma partida de ${nome} na temporada ${temporada}.` : `Nenhuma partida da temporada ${temporada} com esse texto.`}{" "}
        {nasOutras > 0 && (
          <Link href={enderecoNaGeral(busca, textoLivre)} className={ESTILO_LINK}>
            Ver nas outras temporadas: {nasOutras}
          </Link>
        )}
      </>
    );
  } else {
    texto = (
      <>
        Nenhuma partida{nome && ` de ${nome}`} com esses filtros.{" "}
        <button type="button" onClick={aoLimpar} className={ESTILO_LINK}>
          Limpar filtros
        </button>
      </>
    );
  }
  return <p className="mt-6 rounded-sm border border-borda p-6 text-suave">{texto}</p>;
}
