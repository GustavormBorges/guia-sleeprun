"use client";

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
import { useEffect } from "react";
import { definirRolagem } from "@/lib/rolagem";

gsap.registerPlugin(ScrollTrigger);

/**
 * Rolagem suave (Lenis) no site todo, movida pelo relógio do GSAP para o ScrollTrigger ficar em
 * sincronia. O Lenis só remede até onde a roda desce quando o <html> muda de altura: não dê altura
 * fixa a ele (h-full), senão o limite fica o da primeira página aberta. Desligada para quem pede menos
 * movimento; no toque fica a rolagem nativa.
 */
export function RolagemSuave() {
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const lenis = new Lenis({ autoRaf: false, lerp: 0.12 });
    const aCadaQuadro = (tempo: number) => lenis.raf(tempo * 1000);
    lenis.on("scroll", ScrollTrigger.update);
    gsap.ticker.add(aCadaQuadro);
    gsap.ticker.lagSmoothing(0);
    definirRolagem(lenis);
    return () => {
      definirRolagem(null);
      gsap.ticker.remove(aCadaQuadro);
      lenis.destroy();
    };
  }, []);
  return null;
}
