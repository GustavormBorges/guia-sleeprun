"use client";

import Link from "next/link";
import { useTemporadaDaCurva } from "./useTemporadaDaCurva";

export type CartaoDeTemporada = {
  numero: number;
  videos: number;
  periodo: string;
  ratingMin: number | null;
  ratingMax: number | null;
  partidas: number;
};

/**
 * Cartões das temporadas. Tocar no cartão escolhe a temporada na curva (mais acima) e leva até ela;
 * o link "Ver episódios" abre a página da temporada.
 */
export function CartoesDeTemporada({ temporadas }: { temporadas: CartaoDeTemporada[] }) {
  const [escolhida, escolher] = useTemporadaDaCurva();

  const aoEscolher = (numero: number) => {
    const alvo = String(numero);
    escolher(escolhida === alvo ? "" : alvo);
    if (escolhida !== alvo) {
      const reduzir = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      document.getElementById("curva")?.scrollIntoView({ behavior: reduzir ? "auto" : "smooth", block: "start" });
    }
  };

  return (
    <ul className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {temporadas.map((t) => {
        const ativa = escolhida === String(t.numero);
        return (
          <li key={t.numero} className={`cartao flex flex-col ${ativa ? "border-destaque" : ""}`}>
            <button
              type="button"
              onClick={() => aoEscolher(t.numero)}
              aria-pressed={ativa}
              aria-label={`Temporada ${t.numero}: mostrar na curva de rating`}
              className="block w-full flex-1 cursor-pointer rounded-t-2xl p-5 pb-3 text-left"
            >
              <span className="flex items-baseline justify-between">
                <span className="font-display text-2xl font-semibold">Temporada {t.numero}</span>
                <span className="text-sm text-suave">{t.videos} vídeos</span>
              </span>
              <span className="mt-1 block text-sm text-suave">{t.periodo}</span>
              <span className="mt-4 block text-sm">
                <span className="text-suave">Rating </span>
                {t.ratingMin}–{t.ratingMax}
                <span className="text-suave"> · {t.partidas} partidas</span>
              </span>
            </button>
            <Link href={`/temporada/${t.numero}/`} className="px-5 pt-1 pb-4 text-sm text-destaque hover:underline">
              Ver episódios →
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
