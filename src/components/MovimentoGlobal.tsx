"use client";

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { usePathname } from "next/navigation";
import { useEffect } from "react";

gsap.registerPlugin(ScrollTrigger);

/** O que aparece subindo ao entrar na tela, em qualquer página (o hero tem a própria animação). */
// Fora: a abertura da home e as listas que mudam com busca, filtros ou ordem ([data-sem-revelar]).
// Nessas, os gatilhos calculados no carregamento ficam velhos quando a lista se reordena, e os títulos
// que estavam escondidos esperando a rolagem não voltavam mais.
const ALVOS = "main :is(h1, h2, .cartao, [data-revela]):not([data-intro] *, [data-sem-revelar] *, .sr-only)";

const movimentoLiberado = () => matchMedia("(prefers-reduced-motion: no-preference)").matches;

/**
 * Entradas ao rolar no site todo (a troca de página fica em TrocaDePagina). Some para quem pede
 * menos movimento.
 */
export function MovimentoGlobal() {
  const rota = usePathname();

  // Entradas ao rolar: só o que ainda está abaixo da tela (o que já aparece não pisca).
  useEffect(() => {
    if (!movimentoLiberado()) return;
    const alvos = gsap.utils
      .toArray<HTMLElement>(ALVOS)
      .filter((el) => el.getBoundingClientRect().top > window.innerHeight * 0.95);
    if (alvos.length === 0) return;
    gsap.set(alvos, { opacity: 0, y: 28 });
    // Descendo, sobem e aparecem; subindo de volta, somem de novo (e reaparecem na próxima descida).
    const lotes = ScrollTrigger.batch(alvos, {
      start: "top 92%",
      onEnter: (lote) =>
        gsap.to(lote, { opacity: 1, y: 0, duration: 0.7, ease: "expo.out", stagger: 0.06, overwrite: true }),
      onLeaveBack: (lote) =>
        gsap.to(lote, { opacity: 0, y: 28, duration: 0.4, ease: "power2.in", stagger: 0.03, overwrite: true }),
    });
    return () => {
      lotes.forEach((t) => t.kill());
      gsap.set(alvos, { clearProps: "opacity,transform" });
    };
  }, [rota]);

  return null;
}
