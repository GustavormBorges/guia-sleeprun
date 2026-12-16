"use client";

import { useEffect } from "react";
import { destravarSom, iniciarSom, tocar } from "@/lib/som";

const CLICAVEL = "a[href], button, [role='button'], summary";

/**
 * Som de clique em links e botões no site todo (sem som ao passar o mouse).
 * Quem tem som próprio (os controles do tabuleiro) fica dentro de [data-som-silencio].
 */
export function SomGlobal() {
  useEffect(() => {
    iniciarSom();

    const destravar = () => destravarSom();
    const aoClicar = (e: MouseEvent) => {
      const alvo = (e.target as Element | null)?.closest(CLICAVEL);
      if (!alvo || alvo.closest("[data-som-silencio]")) return;
      tocar("clique");
    };
    window.addEventListener("pointerdown", destravar, { capture: true });
    window.addEventListener("keydown", destravar, { capture: true });
    window.addEventListener("click", aoClicar);
    return () => {
      window.removeEventListener("pointerdown", destravar, { capture: true });
      window.removeEventListener("keydown", destravar, { capture: true });
      window.removeEventListener("click", aoClicar);
    };
  }, []);
  return null;
}
