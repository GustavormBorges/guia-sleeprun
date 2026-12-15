"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";

/** Setas ← e → do teclado levam ao episódio anterior e ao próximo (fora de campos de texto). */
export function AtalhosDeEpisodio({ anterior, proximo }: { anterior: string | null; proximo: string | null }) {
  const roteador = useRouter();
  useEffect(() => {
    function aoTeclar(e: KeyboardEvent) {
      if (e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
      const alvo = e.target as HTMLElement | null;
      if (alvo?.closest("input, textarea, select, iframe, [contenteditable='true']")) return;
      const destino = e.key === "ArrowLeft" ? anterior : e.key === "ArrowRight" ? proximo : null;
      if (!destino) return;
      e.preventDefault();
      roteador.push(destino);
    }
    window.addEventListener("keydown", aoTeclar);
    return () => window.removeEventListener("keydown", aoTeclar);
  }, [anterior, proximo, roteador]);
  return null;
}
