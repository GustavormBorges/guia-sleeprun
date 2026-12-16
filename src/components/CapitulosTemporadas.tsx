"use client";

import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import type { Capitulo } from "@/lib/capitulos";
import { formatarTimer } from "@/lib/timer";
import { Ficha } from "./Ficha";
import { TabuleiroSvg } from "./TabuleiroSvg";

gsap.registerPlugin(useGSAP, ScrollTrigger);

function NumeroDaTemporada({ n, className }: { n: number; className: string }) {
  return (
    <h3 className={`font-display leading-[0.8] uppercase ${className}`}>
      T{n}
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

function PainelDaBusca({ id }: { id: string }) {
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
        <label htmlFor={id} className="sr-only">
          Buscar abertura, adversário ou título
        </label>
        <input
          id={id}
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
/** Velocidade do giro sozinho, em px por segundo. */
const VELOCIDADE = 45;

/**
 * As 7 temporadas como capítulos num carrossel infinito: giram sozinhas e, quando a seção chega
 * ao topo, ela fica presa e a rolagem da página empurra o carrossel (para frente e para trás).
 */
export function CapitulosTemporadas({ capitulos }: { capitulos: Capitulo[] }) {
  const raiz = useRef<HTMLElement>(null);
  const trilho = useRef<HTMLDivElement>(null);
  const copia = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const el = trilho.current;
        if (!el) return;
        let x = 0;
        let parado = false;
        let visivel = false;
        let rolagemAnterior = 0;
        // Largura de uma volta (uma cópia dos painéis): ao passar dela, o carrossel recomeça sem emenda.
        const volta = () => copia.current?.offsetWidth ?? 1;
        const mover = (dx: number) => {
          const v = volta();
          x = (((x + dx) % v) + v) % v;
          gsap.set(el, { x: -x });
        };
        const aCadaQuadro = (_t: number, dt: number) => {
          if (visivel && !parado) mover((VELOCIDADE * dt) / 1000);
        };
        gsap.ticker.add(aCadaQuadro);

        const gatilho = ScrollTrigger.create({
          trigger: raiz.current,
          start: () => `top ${document.querySelector("header")?.offsetHeight ?? 0}px`,
          end: () => `+=${Math.max(window.innerHeight, volta() - window.innerWidth)}`,
          pin: true,
          invalidateOnRefresh: true,
          onUpdate: (self) => {
            const rolagem = self.scroll();
            mover(rolagem - rolagemAnterior);
            rolagemAnterior = rolagem;
          },
          onRefresh: (self) => {
            rolagemAnterior = self.scroll();
          },
        });
        // Só gira quando a seção aparece na tela.
        const vigia = ScrollTrigger.create({
          trigger: raiz.current,
          start: "top bottom",
          end: "bottom top",
          onToggle: (self) => {
            visivel = self.isActive;
            rolagemAnterior = gatilho.scroll();
          },
        });
        // Mouse em cima pausa o giro, para dar tempo de ler e clicar.
        const pausar = () => (parado = true);
        const seguir = () => (parado = false);
        el.addEventListener("pointerenter", pausar);
        el.addEventListener("pointerleave", seguir);
        return () => {
          gsap.ticker.remove(aCadaQuadro);
          vigia.kill();
          el.removeEventListener("pointerenter", pausar);
          el.removeEventListener("pointerleave", seguir);
        };
      });
    },
    { scope: raiz },
  );

  return (
    // Largura total da tela; sem animação, vira uma faixa com rolagem lateral nativa (uma cópia só).
    <div className="mx-[calc(50%-50vw)] mt-24 overflow-x-clip">
      <section
        ref={raiz}
        aria-labelledby="titulo-capitulos"
        className="flex h-[calc(100svh-4.5rem)] flex-col overflow-hidden border-y border-borda motion-reduce:h-auto"
      >
        <div className="flex items-baseline justify-between px-5 pt-6 sm:px-10">
          <h2 id="titulo-capitulos" className="font-display text-3xl uppercase sm:text-5xl">
            As 7 runs
          </h2>
          <p className="font-mono text-[11px] tracking-widest text-suave uppercase">Role ou espere →</p>
        </div>
        <div className="min-h-0 flex-1 overflow-hidden motion-reduce:overflow-x-auto motion-reduce:py-8">
          <div ref={trilho} className="flex h-full w-max">
            <div ref={copia} className="flex h-full">
              {capitulos.map((c) => (
                <PainelDoCapitulo key={c.temporada} c={c} />
              ))}
              <PainelDaBusca id="busca-capitulos" />
            </div>
            {/* Segunda cópia só para o loop sem emenda: invisível para leitor de tela e teclado. */}
            <div aria-hidden="true" inert className="flex h-full motion-reduce:hidden">
              {capitulos.map((c) => (
                <PainelDoCapitulo key={c.temporada} c={c} />
              ))}
              <PainelDaBusca id="busca-capitulos-copia" />
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
