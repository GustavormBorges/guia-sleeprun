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
          Os vídeos que você marca como vistos ficam guardados só neste
          navegador, sem login. Para continuar em outro aparelho, leve o código
          ou o QR abaixo.
        </p>
      </TituloDePagina>
      <PainelDeProgresso />
    </>
  );
}
