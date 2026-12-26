import type { Metadata } from "next";
import { AnaliseDasPartidas } from "@/components/AnaliseDasPartidas";
import { TituloDePagina } from "@/components/TituloDePagina";
import { canonico } from "@/lib/enderecos";

export const metadata: Metadata = {
  title: "Analisar minhas partidas do Chess.com por abertura e erro",
  description:
    "Digite seu nome no Chess.com e veja as aberturas que você mais jogou nas últimas partidas, em que lance cada derrota virou e monte um curso curto com episódios do GM Krikor. Grátis, sem login.",
  alternates: canonico("/minhas-partidas/"),
};

export default function PaginaDasMinhasPartidas() {
  return (
    <>
      <TituloDePagina caderno="leitores" titulo="Analisar minhas partidas">
        <p>Veja quais aberturas você mais jogou, em que lance cada derrota virou e por quais episódios do Krikor começar. Depois, monte um curso curto com eles.</p>
      </TituloDePagina>
      <AnaliseDasPartidas />
    </>
  );
}
