import type { Metadata } from "next";
import { Suspense } from "react";
import { CurvaDeRating, EsperaDaCurva } from "@/components/CurvaDeRating";

export const metadata: Metadata = {
  title: "Curva de rating",
  description:
    "O rating do GM Krikor partida por partida nas 7 temporadas do SleepRun, com as faixas de 400 a 1600+ e o link do episódio de cada ponto.",
};

export default function PaginaDaCurva() {
  return (
    <>
      <h1 className="font-display text-4xl font-semibold">Curva de rating</h1>
      <p className="mt-3 max-w-3xl text-suave">
        Cada ponto é uma partida, na ordem em que foi jogada, com a cor do resultado (verde, vitória; vermelho, derrota;
        cinza, empate). As faixas do fundo são as mesmas da página de conceitos. Escolha uma temporada para ver a subida de
        perto.
      </p>
      <div className="mt-8">
        <Suspense fallback={<EsperaDaCurva />}>
          <CurvaDeRating />
        </Suspense>
      </div>
    </>
  );
}
