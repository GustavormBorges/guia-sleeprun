"use client";

import { useEffect, useRef, type ReactNode } from "react";

/** Suaviza a troca do conteúdo quando `sinal` muda, sem recriar o que está dentro (as peças piscariam). */
export function Esmaecer({ sinal, className, children }: { sinal: unknown; className?: string; children: ReactNode }) {
  const caixa = useRef<HTMLDivElement>(null);
  const anterior = useRef(sinal);
  useEffect(() => {
    if (anterior.current === sinal) return;
    anterior.current = sinal;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    caixa.current?.animate([{ opacity: 0.35 }, { opacity: 1 }], { duration: 280, easing: "ease-out" });
  }, [sinal]);
  return (
    <div ref={caixa} className={className}>
      {children}
    </div>
  );
}
