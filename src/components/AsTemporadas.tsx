"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import type { Capitulo } from "@/lib/capitulos";
import { tocar } from "@/lib/som";
import type { Split } from "@/lib/splits";
import { somDoLance } from "@/lib/tabuleiro";
import { formatarTimer } from "@/lib/timer";
import { TabuleiroSvg } from "./TabuleiroSvg";
import { TEMPORADAS } from "@/lib/temporadas";

/** Onde o clique passa os lances um a um; nas outras telas ele mostra direto a posição final. */
const PASSA_OS_LANCES = "(min-width: 1024px) and (min-height: 700px) and (prefers-reduced-motion: no-preference)";
/** Tempo entre um lance e outro, em ms. */
const RITMO = 350;

const ultimoPasso = (s: Split | undefined) => Math.max(0, (s?.linha?.posicoes.length ?? 1) - 1);

/** As temporadas: escolher uma mostra os números dela e joga no tabuleiro a abertura mais enfrentada. */
export function AsTemporadas({ splits, capitulos }: { splits: Split[]; capitulos: Capitulo[] }) {
  const relogio = useRef<number | undefined>(undefined);
  const [ativo, setAtivo] = useState(0);
  const [passo, setPasso] = useState(ultimoPasso(splits[0]));
  const [deslize, setDeslize] = useState<{ de: number; para: number; id: number } | null>(null);
  useEffect(() => () => window.clearInterval(relogio.current), []);

  function irPara(k: number) {
    window.clearInterval(relogio.current);
    const linha = splits[k]?.linha;
    const fim = ultimoPasso(splits[k]);
    setAtivo(k);
    setDeslize(null);
    if (!linha || !matchMedia(PASSA_OS_LANCES).matches) return setPasso(fim);
    setPasso(0);
    let n = 0;
    relogio.current = window.setInterval(() => {
      if (n >= fim) return window.clearInterval(relogio.current);
      n += 1;
      const casas = linha.destaques[n] ?? [];
      if (casas.length === 2) {
        setDeslize({ de: casas[0], para: casas[1], id: k * 1000 + n });
        tocar(somDoLance(linha.lances, linha.posicoes, n, casas[1]));
      } else setDeslize(null);
      setPasso(n);
    }, RITMO);
  }

  const linha = splits[ativo]?.linha;
  const c = capitulos[ativo];
  return (
    <section aria-labelledby="titulo-temporadas" className="mt-20">
      <h2 id="titulo-temporadas" className="font-display text-2xl sm:text-3xl">
        As {TEMPORADAS.length} temporadas
      </h2>
      <div className="mt-6 grid gap-8 lg:grid-cols-[22rem_1fr] lg:gap-14">
        <figure className="mx-auto w-full max-w-[22rem]">
          {linha && (
            <TabuleiroSvg
              posicao={linha.posicoes[passo]}
              destaque={linha.destaques[passo]}
              deslize={deslize}
              spriteNaPagina
              className="tabuleiro-quieto block w-full"
              rotulo={`Tabuleiro: ${linha.nome}, lance ${passo} de ${ultimoPasso(splits[ativo])}`}
            />
          )}
          <figcaption className="mt-2 truncate font-meta text-xs text-suave">
            Mais enfrentada na T{c.temporada}: {linha?.familia}
            {c.familia && ` (${c.familia.vezes}×)`}
          </figcaption>
        </figure>
        <ol className="border-t border-borda font-meta text-sm" data-som-silencio>
          {capitulos.map((t, k) => (
            <li key={t.temporada} className={`grid grid-cols-[1fr_auto] items-center border-b border-borda ${k === ativo ? "bg-card" : ""}`}>
              <button
                type="button"
                onClick={() => irPara(k)}
                aria-pressed={k === ativo}
                className="linha-clicavel grid min-h-13 cursor-pointer grid-cols-[2.5rem_1fr] items-baseline gap-x-3 px-3 py-2 text-left sm:grid-cols-[2.5rem_7rem_6rem_1fr]"
              >
                <span className={`font-display text-xl ${k === ativo ? "text-destaque" : ""}`}>
                  <span className="sr-only">Temporada </span>T{t.temporada}
                </span>
                <span>{t.partidas} partidas</span>
                <span className="text-suave max-sm:col-start-2">
                  <span className="sr-only">rating </span>
                  {t.ratingMin}–{t.ratingMax}
                </span>
                <span className="text-suave max-sm:hidden">{formatarTimer(t.segundos).slice(0, -3)} h de vídeo</span>
              </button>
              <Link
                href={`/temporada/${t.temporada}/`}
                aria-label={`Ver a temporada ${t.temporada}`}
                className="inline-flex min-h-11 items-center px-3 text-suave underline decoration-suave/40 underline-offset-4 hover:text-destaque"
              >
                Ver episódios
              </Link>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
