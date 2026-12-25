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
      className={`shrink-0 font-mono text-[11px] tracking-[0.18em] uppercase transition-transform duration-300 [transition-timing-function:var(--ease-saida)] ${
        visto
          ? "-rotate-6 border-2 border-destaque px-2 py-0.5 text-destaque"
          : "border border-dashed border-suave/70 px-2 py-0.5 text-suave hover:border-foreground hover:text-foreground"
      } ${className}`}
    >
      {visto ? (
        "Visto"
      ) : (
        <>
          Marcar<span className="sr-only"> como visto</span>
        </>
      )}
    </button>
  );
}
