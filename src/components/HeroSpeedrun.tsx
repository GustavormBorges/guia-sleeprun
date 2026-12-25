"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { tocar } from "@/lib/som";
import type { Split } from "@/lib/splits";
import { somDoLance } from "@/lib/tabuleiro";
import { formatarTimer } from "@/lib/timer";
import { TabuleiroSvg } from "./TabuleiroSvg";
import { ContinueEstudando } from "./ContinueEstudando";
import { ContinuarAssistindo } from "./ContinuarAssistindo";

/** Onde o clique passa os lances um a um; nas outras telas ele mostra direto a posição final. */
const PASSA_OS_LANCES = "(min-width: 1024px) and (min-height: 700px) and (prefers-reduced-motion: no-preference)";
/** Tempo entre um lance e outro, em ms. */
const RITMO = 350;
const POSICAO_INICIAL = "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR";

const ultimoPasso = (s: Split | undefined) => Math.max(0, (s?.linha?.posicoes.length ?? 1) - 1);

type Props = { splits: Split[]; numeros: { partidas: number; comVideo: number; comMinuto: number } };

/**
 * Hero da home: para que serve o site, as horas de vídeo, os splits das 7 temporadas e o tabuleiro.
 * O HTML já chega pronto, sem animação de entrada, e a seção rola com a página. A temporada só muda
 * por clique ou teclado.
 */
export function HeroSpeedrun({ splits, numeros }: Props) {
  const relogio = useRef<number | undefined>(undefined);
  const [ativo, setAtivo] = useState(0);
  const [passo, setPasso] = useState(0);
  const [deslize, setDeslize] = useState<{ de: number; para: number; id: number } | null>(null);

  const total = splits.reduce((soma, s) => soma + s.segundos, 0);
  const ratings = splits.flatMap((s) => [s.ratingMin, s.ratingMax]).filter((r): r is number => r !== null);

  useEffect(() => () => window.clearInterval(relogio.current), []);

  /** Clique num split: mostra a temporada e joga a abertura dela no tabuleiro. */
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

  const split = splits[ativo];
  const linha = split?.linha;
  const posicao = linha?.posicoes[passo] ?? POSICAO_INICIAL;
  const lance = passo > 0 ? linha?.lances[passo - 1] : undefined;

  return (
    // Largura total da tela.
    <div className="-mt-10 mx-[calc(50%-50vw)]">
      <section
        aria-labelledby="titulo-hero"
        className="relative flex min-h-[calc(100svh-4.5rem)] w-full flex-col overflow-hidden bg-background px-4 pt-5 pb-4 sm:px-8 lg:px-12 [&>*]:mx-auto [&>*]:w-full [&>*]:max-w-[1440px]"
      >
        <h1 id="titulo-hero" className="sr-only">
          Sete subidas. Do rating 400 a mais de 2000.
        </h1>
        {/* Linha de edição da primeira página (Gazeta do xadrez). */}
        <div
          className="flex items-baseline justify-between gap-4 border-t-[3px] border-b border-foreground/80 py-1.5 font-mono text-[11px] tracking-widest text-suave uppercase sm:text-xs"
        >
          <span>
            Guia SleepReRun<span className="hidden sm:inline"> · GM Krikor Mekhitarian</span>
          </span>
          <ContinuarAssistindo senao={<span className="hidden sm:inline">Edição especial · 7 temporadas</span>} />
        </div>

        {/* No celular o título vem inteiro em cima; no desktop ele se divide em volta do tabuleiro. */}
        <p aria-hidden="true" className="pt-4 font-display text-[clamp(2.5rem,13vw,5rem)] leading-[0.85] uppercase lg:hidden">
          Sete subidas.
        </p>

        <div className="flex flex-col gap-4 pt-3 lg:order-1 lg:flex-row lg:items-center lg:justify-between lg:gap-10 lg:pt-0 lg:pb-5">
          {/* Cinco linhas reservadas no celular: a troca da fonte e a do bloco não empurram o tabuleiro. */}
          <div className="max-sm:min-h-[6.875rem]">
            <ContinueEstudando
              senao={
                <p className="max-w-2xl text-base leading-snug lg:text-lg">
                  Estude uma abertura assistindo às partidas do GM Krikor na SleepReRun. São {numeros.partidas} partidas,{" "}
                  {numeros.comVideo} com vídeo na série e {numeros.comMinuto} com link direto para o minuto.
                </p>
              }
            />
          </div>
          <div className="flex shrink-0 flex-col gap-2 sm:flex-row sm:gap-3">
            <Link
              href="/aberturas/"
              className="inline-flex min-h-12 items-center justify-center bg-destaque px-5 font-display text-lg text-sobre-destaque uppercase"
            >
              Escolher uma abertura
            </Link>
            <Link
              href="/temporada/"
              className="inline-flex min-h-12 items-center justify-center border border-foreground/60 px-5 font-display text-lg uppercase hover:border-destaque hover:text-destaque"
            >
              Ver as 7 temporadas
            </Link>
          </div>
        </div>

        <div className="grid flex-1 grid-cols-2 items-center gap-x-4 gap-y-4 py-4 lg:grid-cols-[1fr_auto_1fr] lg:gap-10 lg:py-6">
          <div aria-hidden="true" className="order-2 lg:order-1 lg:text-right">
            <p className="hidden font-display text-[clamp(3rem,5.8vw,6.6rem)] leading-[0.82] uppercase lg:block">
              Sete
            </p>
            <p className="font-mono text-[11px] tracking-widest text-suave uppercase lg:mt-4">
              Tempo de vídeo
            </p>
            <p className="font-mono text-[clamp(1.4rem,3.4vw,3.25rem)] leading-none text-destaque">
              {formatarTimer(total)}
            </p>
          </div>

          <figure className="order-1 col-span-2 mx-auto w-[min(88vw,30svh)] lg:order-2 lg:w-[min(42svh,520px)] lg:col-span-1">
            <TabuleiroSvg
              posicao={posicao}
              destaque={linha?.destaques[passo] ?? []}
              deslize={deslize}
              spriteNaPagina
              className="block w-full"
              rotulo={linha ? `Tabuleiro: ${linha.nome}, lance ${passo} de ${ultimoPasso(split)}` : "Tabuleiro"}
            />
            <figcaption className="mt-3 flex items-baseline justify-between gap-3 font-mono text-xs text-suave">
              <span className="truncate">
                <span className="text-destaque">T{split?.temporada}</span> · {linha?.familia ?? "—"}
                {linha && <> · {linha.nome}</>}
              </span>
              <span className="shrink-0 text-foreground">{lance ?? "início"}</span>
            </figcaption>
          </figure>

          <div aria-hidden="true" className="order-3">
            <p className="hidden font-display text-[clamp(3rem,5.8vw,6.6rem)] leading-[0.82] uppercase lg:block">
              Subidas.
            </p>
            <p className="font-mono text-[11px] tracking-widest text-suave uppercase lg:mt-4">
              Rating
            </p>
            <p className="font-mono text-[clamp(1.4rem,3.4vw,3.25rem)] leading-none">
              {Math.min(...ratings)} → {Math.max(...ratings)}
            </p>
          </div>
        </div>

        <div className="lg:order-2">
          <ol className="grid grid-cols-7 border-t-4 border-double border-borda" aria-label="Splits: uma temporada por split">
            {splits.map((s, k) => {
              const atual = k === ativo;
              return (
                <li key={s.temporada}>
                  <button
                    type="button"
                    onClick={() => irPara(k)}
                    aria-current={atual ? "step" : undefined}
                    className={`flex w-full flex-col items-start gap-0.5 border-r border-borda px-2 py-2.5 text-left font-mono transition-colors duration-150 last:border-r-0 sm:px-3 ${
                      atual ? "bg-destaque text-sobre-destaque" : "hover:bg-card-alto"
                    }`}
                  >
                    <span className="text-[11px] tracking-widest uppercase opacity-85">
                      <span className="sr-only">Temporada </span>T{s.temporada}
                      <span className="sr-only">, tempo de vídeo</span>
                    </span>
                    <span className="text-xs sm:text-base">{formatarTimer(s.segundos).slice(0, -3)}</span>
                    <span className="text-[11px] opacity-85 max-sm:sr-only">
                      <span className="sr-only">, rating </span>
                      {s.ratingMin}→{s.ratingMax}
                    </span>
                  </button>
                </li>
              );
            })}
          </ol>
          <p className="mt-3 text-center font-mono text-[11px] tracking-widest text-suave uppercase max-lg:invisible">
            Escolha uma temporada e veja a abertura
          </p>
        </div>
      </section>
    </div>
  );
}
