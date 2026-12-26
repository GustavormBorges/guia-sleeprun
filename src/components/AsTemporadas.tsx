"use client";

import Link from "next/link";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import type { Capitulo } from "@/lib/capitulos";
import { tocar } from "@/lib/som";
import type { Split } from "@/lib/splits";
import { somDoLance } from "@/lib/tabuleiro";
import { formatarTimer } from "@/lib/timer";
import { TabuleiroSvg } from "./TabuleiroSvg";
import { TEMPORADAS } from "@/lib/temporadas";

const MOVIMENTO_REDUZIDO = "(prefers-reduced-motion: reduce)";
/** Tempo entre um lance e outro, em ms. */
const RITMO = 350;

const ultimoPasso = (s: Split | undefined) => Math.max(0, (s?.linha?.posicoes.length ?? 1) - 1);

function ouvirMovimentoReduzido(avisar: () => void) {
  const preferencia = matchMedia(MOVIMENTO_REDUZIDO);
  preferencia.addEventListener("change", avisar);
  return () => preferencia.removeEventListener("change", avisar);
}

/**
 * As temporadas: escolher uma mostra os números dela e joga no tabuleiro a abertura mais enfrentada, da
 * posição inicial até a formação. Com movimento reduzido, a formação aparece direto.
 */
export function AsTemporadas({ splits, capitulos }: { splits: Split[]; capitulos: Capitulo[] }) {
  const figura = useRef<HTMLElement>(null);
  /** Um objeto novo por escolha: tocar de novo na mesma temporada repete os lances. */
  const [escolha, setEscolha] = useState({ k: 0, clicada: false });
  const [passoGuardado, setPasso] = useState(0);
  const [deslize, setDeslize] = useState<{ de: number; para: number; id: number } | null>(null);
  const calmo = useSyncExternalStore(ouvirMovimentoReduzido, () => matchMedia(MOVIMENTO_REDUZIDO).matches, () => false);
  const ativo = escolha.k;
  const passo = calmo ? ultimoPasso(splits[ativo]) : passoGuardado;

  function irPara(k: number) {
    setEscolha({ k, clicada: true });
    setPasso(0);
    setDeslize(null);
  }

  // Os lances só começam com o tabuleiro na tela: no celular ele pode estar acima da lista na hora do toque.
  useEffect(() => {
    const linha = splits[escolha.k]?.linha;
    if (calmo || !linha || !figura.current) return;
    let relogio: number | undefined;
    let n = 0;
    const observador = new IntersectionObserver(
      ([entrada]) => {
        if (!entrada.isIntersecting) return;
        observador.disconnect();
        relogio = window.setInterval(() => {
          if (n >= ultimoPasso(splits[escolha.k])) return window.clearInterval(relogio);
          n += 1;
          const [de, para] = linha.destaques[n] ?? [];
          setDeslize(para === undefined ? null : { de, para, id: escolha.k * 1000 + n });
          // Som só para quem clicou: rolar a página não faz barulho.
          if (escolha.clicada && para !== undefined) tocar(somDoLance(linha.lances, linha.posicoes, n, para));
          setPasso(n);
        }, RITMO);
      },
      { threshold: 0.5 },
    );
    observador.observe(figura.current);
    return () => {
      observador.disconnect();
      window.clearInterval(relogio);
    };
  }, [escolha, calmo, splits]);

  const linha = splits[ativo]?.linha;
  const c = capitulos[ativo];
  return (
    <section aria-labelledby="titulo-temporadas" className="mt-20">
      <h2 id="titulo-temporadas" className="font-display text-2xl sm:text-3xl">
        As {TEMPORADAS.length} temporadas
      </h2>
      <div className="mt-6 grid gap-8 lg:grid-cols-[22rem_1fr] lg:gap-14">
        <figure ref={figura} className="mx-auto w-full max-w-[22rem]">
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
