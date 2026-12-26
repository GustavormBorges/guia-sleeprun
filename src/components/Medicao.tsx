"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { medir } from "@/lib/medicao";

/** O nome da ação que este clique conta, ou null. Lido antes de o clique mudar a tela. */
function acaoDoClique(alvo: Element): string | null {
  if (alvo.closest("button[data-revisei]")) return "revisao: ja revisei";
  // Tocar de novo no motivo escolhido desfaz: só conta quando entra na fila.
  if (alvo.closest("button[data-motivo][aria-pressed=false]")) return "revisao: marcou";
  const retomada = alvo.closest("a")?.closest<HTMLElement>("[data-retomada]")?.dataset.retomada;
  return retomada ? `retomada: ${retomada}` : null;
}

/** Não mostra nada: conta as páginas abertas, os vídeos abertos, a retomada, a revisão e onde a visita termina. */
export function Medicao() {
  const rota = usePathname();
  const atual = useRef(rota);

  useEffect(() => {
    atual.current = rota;
    medir(rota);
  }, [rota]);

  useEffect(() => {
    const aoClicar = (e: MouseEvent) => {
      if (!(e.target instanceof Element)) return;
      const acao = acaoDoClique(e.target);
      if (acao) medir(acao);
      if (e.target.closest("[data-video]")) medir(`video em ${atual.current}`);
    };
    const aoSair = () => medir(`fim em ${atual.current}`);
    document.addEventListener("click", aoClicar, true);
    window.addEventListener("pagehide", aoSair);
    return () => {
      document.removeEventListener("click", aoClicar, true);
      window.removeEventListener("pagehide", aoSair);
    };
  }, []);

  return null;
}
