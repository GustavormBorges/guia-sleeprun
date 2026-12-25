"use client";

import type { MouseEvent } from "react";
import { alternarVisto } from "@/lib/vistos";
import { useVistos } from "./useVistos";

/**
 * "Já vi" de uma partida: um estado, não um botão que dispute com o play. Círculo vazio quando falta,
 * círculo dourado com ✓ quando vista. Fica guardado só neste navegador.
 */
export function CarimboVisto({
  id,
  className = "",
}: {
  id: string;
  className?: string;
}) {
  const visto = useVistos().has(id);

  function marcar(ev: MouseEvent<HTMLButtonElement>) {
    const botao = ev.currentTarget;
    const carimbos = () => [...document.querySelectorAll<HTMLButtonElement>("button[data-carimbo]")];
    const lugar = carimbos().indexOf(botao);
    alternarVisto(id);
    // Com "Só as que não vi" a linha some: o foco passa para a que ficou no lugar dela.
    setTimeout(() => {
      if (!botao.isConnected) (carimbos()[lugar] ?? carimbos().at(-1))?.focus({ preventScroll: true });
    });
  }

  return (
    <button
      type="button"
      data-estudo
      data-carimbo
      onClick={marcar}
      aria-pressed={visto}
      title={visto ? "Desmarcar como visto" : "Marcar como visto"}
      className={`group inline-flex min-h-11 min-w-11 shrink-0 cursor-pointer items-center gap-2 ${className}`}
    >
      <span
        aria-hidden="true"
        className={`inline-flex size-5 items-center justify-center rounded-full border text-[11px] font-bold transition-colors ${
          visto ? "border-destaque bg-destaque text-sobre-destaque" : "border-suave/70 text-transparent group-hover:border-foreground"
        }`}
      >
        ✓
      </span>
      <span className={visto ? "text-destaque" : "text-suave group-hover:text-foreground"}>
        {visto ? (
          "Visto"
        ) : (
          <>
            Marcar<span className="sr-only"> como visto</span>
          </>
        )}
      </span>
    </button>
  );
}
