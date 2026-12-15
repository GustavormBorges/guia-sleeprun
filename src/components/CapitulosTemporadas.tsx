"use client";

import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import type { Capitulo } from "@/lib/capitulos";
import { formatarTimer } from "@/lib/timer";
import { TabuleiroSvg } from "./TabuleiroSvg";

gsap.registerPlugin(useGSAP, ScrollTrigger);

function Ficha({ rotulo, valor }: { rotulo: string; valor: string }) {
  return (
    <div className="flex items-baseline justify-between gap-4 border-b border-borda py-1.5 lg:py-2">
      <dt className="text-[11px] tracking-widest text-suave uppercase">{rotulo}</dt>
      <dd className="text-right text-sm sm:text-base">{valor}</dd>
    </div>
  );
}

function NumeroDaTemporada({ n, className }: { n: number; className: string }) {
  return (
    <h3 className={`font-display leading-[0.8] uppercase ${className}`}>
      T{n}
      <span className="ml-2 align-top font-mono text-sm font-normal tracking-widest text-suave">/ 7</span>
    </h3>
  );
}

function PainelDoCapitulo({ c }: { c: Capitulo }) {
  return (
    <article className="flex h-full w-[86vw] shrink-0 flex-col justify-center gap-5 border-r border-borda px-5 sm:px-10 lg:w-[62vw] lg:flex-row lg:items-center lg:gap-12">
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
      <div className="min-w-0 flex-1">
        <NumeroDaTemporada n={c.temporada} className="hidden text-[clamp(4rem,9vw,8rem)] lg:block" />
        <dl className="font-mono lg:mt-5">
          <Ficha rotulo="Período" valor={`${c.primeiraData} → ${c.ultimaData}`} />
          <Ficha rotulo="Tempo de vídeo" valor={formatarTimer(c.segundos)} />
          <Ficha rotulo="Partidas" valor={`${c.partidas} em ${c.videos} vídeos`} />
          <Ficha rotulo="Rating" valor={`${c.ratingMin} → ${c.ratingMax}`} />
          <Ficha rotulo="Placar" valor={`${c.placar.vitorias}V ${c.placar.empates}E ${c.placar.derrotas}D`} />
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

function PainelDaBusca() {
  const roteador = useRouter();
  const [termo, setTermo] = useState("");
  return (
    <div className="flex h-full w-[86vw] shrink-0 flex-col justify-center px-5 sm:px-10 lg:w-[56vw]">
      <h3 className="font-display text-[clamp(3rem,7vw,6.5rem)] leading-[0.85] uppercase">
        Procurando
        <br />
        uma partida?
      </h3>
      <form
        role="search"
        onSubmit={(e) => {
          e.preventDefault();
          const q = termo.trim();
          roteador.push(q ? `/busca/?q=${encodeURIComponent(q)}` : "/busca/");
        }}
        className="mt-8 flex max-w-xl gap-2"
      >
        <label htmlFor="busca-capitulos" className="sr-only">
          Buscar abertura, adversário ou título
        </label>
        <input
          id="busca-capitulos"
          type="search"
          value={termo}
          onChange={(e) => setTermo(e.target.value)}
          placeholder="Abertura, adversário ou título"
          className="min-w-0 flex-1 rounded border border-borda bg-card px-4 py-3 placeholder:text-suave focus:border-destaque"
        />
        <button type="submit" className="rounded bg-destaque px-5 font-display text-lg text-sobre-destaque uppercase">
          Buscar
        </button>
      </form>
      <p className="mt-4 font-mono text-xs text-suave">
        Nas 7 temporadas, com filtros por abertura, resultado e cor.
      </p>
    </div>
  );
}

/** As 7 temporadas como capítulos que passam na horizontal enquanto a página rola. */
export function CapitulosTemporadas({ capitulos }: { capitulos: Capitulo[] }) {
  const raiz = useRef<HTMLElement>(null);
  const trilho = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const distancia = () => Math.max(0, (trilho.current?.scrollWidth ?? 0) - window.innerWidth);
        gsap.to(trilho.current, {
          x: () => -distancia(),
          ease: "none",
          scrollTrigger: {
            trigger: raiz.current,
            start: () => `top ${document.querySelector("header")?.offsetHeight ?? 0}px`,
            end: () => `+=${distancia()}`,
            pin: true,
            scrub: 0.6,
            invalidateOnRefresh: true,
          },
        });
      });
    },
    { scope: raiz },
  );

  return (
    // Largura total da tela; sem animação, o trilho vira uma faixa com rolagem lateral nativa.
    <div className="mx-[calc(50%-50vw)] mt-24">
      <section
        ref={raiz}
        aria-labelledby="titulo-capitulos"
        className="flex h-[calc(100svh-4.5rem)] flex-col overflow-hidden border-y border-borda motion-reduce:h-auto"
      >
        <div className="flex items-baseline justify-between px-5 pt-6 sm:px-10">
          <h2 id="titulo-capitulos" className="font-display text-3xl uppercase sm:text-5xl">
            As 7 runs
          </h2>
          <p className="font-mono text-[11px] tracking-widest text-suave uppercase">Role →</p>
        </div>
        <div className="min-h-0 flex-1 motion-reduce:overflow-x-auto motion-reduce:py-8">
          <div ref={trilho} className="flex h-full w-max">
            {capitulos.map((c) => (
              <PainelDoCapitulo key={c.temporada} c={c} />
            ))}
            <PainelDaBusca />
          </div>
        </div>
      </section>
    </div>
  );
}
