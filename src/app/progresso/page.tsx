import type { Metadata } from "next";
import { PainelDeProgresso } from "@/components/PainelDeProgresso";
import { TituloDePagina } from "@/components/TituloDePagina";

export const metadata: Metadata = {
  title: "Seu progresso",
  description:
    "Os vídeos do SleepReRun que você já viu, e um código para levar esse progresso para outro aparelho, sem login.",
  robots: { index: false },
};

export default function PaginaDeProgresso() {
  return (
    <>
      <TituloDePagina caderno="leitores" titulo="Progresso">
        <p>
          As partidas que você marca como vistas ficam guardadas só neste
          navegador, sem login. Para continuar em outro aparelho, leve o código
          ou o QR abaixo. A fila de revisão e o curso de Minhas partidas não vão no
          código: ficam neste aparelho.
        </p>
      </TituloDePagina>
      <PainelDeProgresso />
    </>
  );
}
