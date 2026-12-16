"use client";

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { usePathname } from "next/navigation";
import { useEffect, useLayoutEffect, useRef } from "react";
import { tocar } from "@/lib/som";

gsap.registerPlugin(ScrollTrigger);

/** O que aparece subindo ao entrar na tela, em qualquer página (o hero tem a própria animação). */
const ALVOS = "main :is(h1, h2, .cartao, [data-revela]):not([data-intro] *, .sr-only)";

const movimentoLiberado = () => matchMedia("(prefers-reduced-motion: no-preference)").matches;

/** Nome curto da página de destino, mostrado na cortina como um "split" de speedrun. */
function rotuloDa(rota: string): string {
  const partes = rota.split("/").filter(Boolean);
  if (partes.length === 0) return "Início";
  if (partes[0] === "temporada" && partes[1]) return partes[3] ? `T${partes[1]} · Ep ${partes[3]}` : `Temporada ${partes[1]}`;
  const nomes: Record<string, string> = {
    temporada: "Temporadas",
    aberturas: "Aberturas",
    conceitos: "Conceitos",
    busca: "Busca",
    creditos: "Créditos",
  };
  return nomes[partes[0]] ?? partes[0];
}

/**
 * Movimento do site todo: a cortina amarela que passa a cada troca de página e as entradas ao
 * rolar. Tudo some para quem pede menos movimento.
 */
export function MovimentoGlobal() {
  const rota = usePathname();
  const cortina = useRef<HTMLDivElement>(null);
  const rotulo = useRef<HTMLSpanElement>(null);
  const primeira = useRef(true);

  // Antes da pintura da página nova: a cortina já cobre a tela e então sobe, revelando a página.
  useLayoutEffect(() => {
    if (primeira.current) {
      primeira.current = false;
      return;
    }
    const el = cortina.current;
    if (!el || !movimentoLiberado()) return;
    if (rotulo.current) rotulo.current.textContent = rotuloDa(rota);
    tocar("cortina");
    const tl = gsap.timeline();
    // ~1 s no total: o nome aparece, fica à vista por um instante e a cortina sobe.
    tl.set(el, { display: "flex", yPercent: 0 })
      .fromTo(rotulo.current, { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: 0.3, ease: "expo.out" })
      .to(el, { yPercent: -100, duration: 0.6, ease: "expo.inOut" }, 0.45)
      .set(el, { display: "none" });
    return () => {
      tl.kill();
      gsap.set(el, { display: "none" });
    };
  }, [rota]);

  // Entradas ao rolar: só o que ainda está abaixo da tela (o que já aparece não pisca).
  useEffect(() => {
    if (!movimentoLiberado()) return;
    const alvos = gsap.utils
      .toArray<HTMLElement>(ALVOS)
      .filter((el) => el.getBoundingClientRect().top > window.innerHeight * 0.95);
    if (alvos.length === 0) return;
    gsap.set(alvos, { opacity: 0, y: 28 });
    const lotes = ScrollTrigger.batch(alvos, {
      start: "top 92%",
      once: true,
      onEnter: (lote) =>
        gsap.to(lote, { opacity: 1, y: 0, duration: 0.7, ease: "expo.out", stagger: 0.06, overwrite: true }),
    });
    return () => {
      lotes.forEach((t) => t.kill());
      gsap.set(alvos, { clearProps: "opacity,transform" });
    };
  }, [rota]);

  return (
    <div
      ref={cortina}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-50 hidden items-end bg-destaque p-6 sm:p-10"
    >
      <span ref={rotulo} className="font-display text-[clamp(3rem,10vw,9rem)] leading-none text-sobre-destaque uppercase" />
    </div>
  );
}
