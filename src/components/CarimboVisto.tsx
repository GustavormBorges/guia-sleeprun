"use client";

import { alternarVisto } from "@/lib/vistos";
import { useVistos } from "./useVistos";

/**
 * "Já vi" de um vídeo, como carimbo de jornal: "VISTO" dourado e inclinado quando marcado,
 * "Marcar" tracejado quando não. Fica guardado só neste navegador.
 */
export function CarimboVisto({
  id,
  className = "",
}: {
  id: string;
  className?: string;
}) {
  const visto = useVistos().has(id);
  return (
    <button
      type="button"
      data-estudo
      onClick={() => alternarVisto(id)}
      aria-pressed={visto}
      title={visto ? "Desmarcar como visto" : "Marcar como visto"}
      // A área de toque tem 44 px; o carimbo desenhado dentro dela continua pequeno.
      className={`group inline-flex min-h-11 shrink-0 cursor-pointer items-center ${className}`}
    >
      <span
        className={`px-2 py-0.5 font-mono text-xs tracking-[0.18em] uppercase transition-transform duration-300 [transition-timing-function:var(--ease-saida)] ${
          visto
            ? "-rotate-6 border-2 border-destaque text-destaque"
            : "border border-dashed border-suave/70 text-suave group-hover:border-foreground group-hover:text-foreground"
        }`}
      >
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
