"use client";

import Link from "next/link";
import { useRef } from "react";
import type { Capitulo } from "@/lib/capitulos";
import { formatarTimer } from "@/lib/timer";
import { Ficha } from "./Ficha";
import { TabuleiroSvg } from "./TabuleiroSvg";

function NumeroDaTemporada({ n, className }: { n: number; className: string }) {
  return (
    <h3 className={`font-display leading-[0.8] uppercase ${className}`}>
      T{n}
    </h3>
  );
}

function PainelDoCapitulo({ c }: { c: Capitulo }) {
  return (
    <article
      // O Tab parava com o botão cortado na borda: o painel do foco vem inteiro para a tela.
      onFocus={(e) => e.currentTarget.scrollIntoView({ block: "nearest", inline: "start" })}
      className="flex w-[86vw] shrink-0 snap-start flex-col justify-center gap-5 border-r border-borda px-5 sm:px-10 lg:w-auto lg:flex-row lg:items-center lg:gap-12 lg:px-14"
    >
      {/* No celular, tabuleiro pequeno e número lado a lado; no desktop, o número vai para a ficha. */}
      <div className="flex items-end gap-4 lg:block">
        <div className="w-[min(40vw,24svh)] shrink-0 lg:w-[min(42svh,420px)]">
          {c.posicao && (
            <TabuleiroSvg posicao={c.posicao} className="block w-full" rotulo={`Posição: ${c.linha}`} />
          )}
          <p className="mt-2 hidden truncate font-mono text-[11px] text-suave lg:block">{c.linha}</p>
        </div>
        <NumeroDaTemporada n={c.temporada} className="text-[clamp(4rem,20vw,6rem)] lg:hidden" />
      </div>
      {/* Ficha estreita: rótulo e valor perto um do outro, e os painéis mais juntos. */}
      <div className="min-w-0 flex-1 lg:w-[min(30rem,36vw)] lg:flex-none">
        <NumeroDaTemporada n={c.temporada} className="hidden text-[clamp(4rem,9vw,8rem)] lg:block" />
        <dl className="font-mono lg:mt-5">
          <Ficha rotulo="Período" valor={`${c.primeiraData} → ${c.ultimaData}`} />
          <Ficha rotulo="Tempo de vídeo" valor={formatarTimer(c.segundos)} />
          <Ficha rotulo="Partidas" valor={`${c.partidas} em ${c.videos} vídeos`} />
          <Ficha rotulo="Rating" valor={`${c.ratingMin} → ${c.ratingMax}`} />
          <Ficha resultado rotulo="Placar" valor={`${c.placar.vitorias}V ${c.placar.empates}E ${c.placar.derrotas}D`} />
          {c.familia && <Ficha rotulo="Mais enfrentada" valor={`${c.familia.nome} · ${c.familia.vezes}×`} />}
        </dl>
        <Link
          href={`/temporada/${c.temporada}/`}
          className="group mt-5 inline-flex items-center gap-3 bg-destaque px-5 py-3 font-display text-lg text-sobre-destaque uppercase lg:mt-6"
        >
          Ver temporada {c.temporada}
          <span aria-hidden="true" className="transition-transform duration-300 group-hover:translate-x-1">
            →
          </span>
        </Link>
      </div>
    </article>
  );
}

/** As 7 temporadas como capítulos numa faixa de rolagem lateral nativa: a página nunca prende. */
export function CapitulosTemporadas({ capitulos }: { capitulos: Capitulo[] }) {
  const faixa = useRef<HTMLDivElement>(null);

  function andar(sentido: 1 | -1) {
    const painel = faixa.current?.querySelector("article");
    const calmo = matchMedia("(prefers-reduced-motion: reduce)").matches;
    faixa.current?.scrollBy({ left: sentido * (painel?.offsetWidth ?? 0), behavior: calmo ? "auto" : "smooth" });
  }

  return (
    // Largura total da tela.
    <div className="mx-[calc(50%-50vw)] mt-24 overflow-x-clip">
      <section aria-labelledby="titulo-capitulos" className="border-y border-borda">
        <div className="flex items-center justify-between gap-4 px-5 pt-6 sm:px-10">
          <h2 id="titulo-capitulos" className="font-display text-3xl uppercase sm:text-5xl">
            As 7 runs
          </h2>
          <p className="font-mono text-xs text-suave sm:hidden">Arraste para o lado →</p>
          <div className="hidden gap-2 sm:flex">
            {([-1, 1] as const).map((sentido) => (
              <button
                key={sentido}
                type="button"
                onClick={() => andar(sentido)}
                aria-label={sentido === 1 ? "Próxima temporada" : "Temporada anterior"}
                className="size-11 rounded-sm border border-borda font-mono hover:border-destaque hover:text-destaque"
              >
                {sentido === 1 ? "→" : "←"}
              </button>
            ))}
          </div>
        </div>
        <div ref={faixa} className="relative flex snap-x overflow-x-auto py-8 [scrollbar-color:var(--suave)_transparent]">
          {capitulos.map((c) => (
            <PainelDoCapitulo key={c.temporada} c={c} />
          ))}
        </div>
      </section>
    </div>
  );
}
