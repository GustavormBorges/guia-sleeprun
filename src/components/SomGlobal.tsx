"use client";

import { useEffect } from "react";
import { destravarSom, iniciarSom, tocar } from "@/lib/som";

const CLICAVEL = "a[href], button, [role='button'], summary";

/**
 * Sons da interface no site todo: clique em links e botões e um toque discreto ao passar o mouse.
 * Quem tem som próprio (os controles do tabuleiro) fica dentro de [data-som-silencio].
 */
export function SomGlobal() {
  useEffect(() => {
    iniciarSom();
    let ultimoAlvo: Element | null = null;

    const destravar = () => destravarSom();
    const aoClicar = (e: MouseEvent) => {
      const alvo = (e.target as Element | null)?.closest(CLICAVEL);
      if (!alvo || alvo.closest("[data-som-silencio]")) return;
      tocar("clique");
    };
    const aoPassar = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      const alvo = (e.target as Element | null)?.closest(CLICAVEL) ?? null;
      if (alvo === ultimoAlvo) return;
      ultimoAlvo = alvo;
      if (alvo && !alvo.closest("[data-som-silencio]")) tocar("hover");
    };

    window.addEventListener("pointerdown", destravar, { capture: true });
    window.addEventListener("keydown", destravar, { capture: true });
    window.addEventListener("click", aoClicar);
    window.addEventListener("pointerover", aoPassar);
    return () => {
      window.removeEventListener("pointerdown", destravar, { capture: true });
      window.removeEventListener("keydown", destravar, { capture: true });
      window.removeEventListener("click", aoClicar);
      window.removeEventListener("pointerover", aoPassar);
    };
  }, []);
  return null;
}
