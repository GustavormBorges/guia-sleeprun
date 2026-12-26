import type { Metadata } from "next";
import { FilaDeRevisao } from "@/components/FilaDeRevisao";
import { TituloDePagina } from "@/components/TituloDePagina";

export const metadata: Metadata = {
  title: "Sua revisão",
  description: "As partidas que você marcou como confusas ou para rever, por abertura, com o play no minuto certo.",
  robots: { index: false },
};

export default function PaginaDeRevisao() {
  return (
    <>
      <TituloDePagina caderno="leitores" titulo="Revisão">
        <p>As partidas que você marcou para voltar, por abertura. A fila fica salva só neste aparelho, sem login: limpar os dados do navegador apaga a fila.</p>
      </TituloDePagina>
      <FilaDeRevisao />
    </>
  );
}
