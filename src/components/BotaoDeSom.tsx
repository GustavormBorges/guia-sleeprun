"use client";

import { useSyncExternalStore } from "react";
import { aoMudarSom, definirSom, somLigado } from "@/lib/som";

/** O "O" de ON/OFF: um peão em pé quando o som está ligado e de cabeça para baixo quando desligado. */
function PeaoDoO({ ligado }: { ligado: boolean }) {
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden="true"
      className="inline-block h-[1.3em] w-[0.95em] align-[-0.28em] transition-transform duration-500 [transition-timing-function:var(--ease-saida)] motion-reduce:transition-none"
      style={{ transform: ligado ? "rotate(0deg)" : "rotate(180deg)" }}
      fill="currentColor"
    >
      <circle cx="12" cy="5.2" r="3.6" />
      <path d="M8.6 9.6h6.8l-1.3 2.2c1.6 1.9 2.4 4.2 2.6 6.6H7.3c.2-2.4 1-4.7 2.6-6.6z" />
      <rect x="5.5" y="19.2" width="13" height="3.3" rx="1" />
    </svg>
  );
}

/** "SOM ON / SOM OFF" no cabeçalho, com barrinhas de equalizador quando ligado. */
export function BotaoDeSom() {
  const ligado = useSyncExternalStore(aoMudarSom, somLigado, () => false);
  return (
    <button
      type="button"
      onClick={() => definirSom(!ligado)}
      aria-pressed={ligado}
      aria-label={ligado ? "Som ligado (clique para desligar)" : "Som desligado (clique para ligar)"}
      data-som-silencio
      className={`flex h-10 shrink-0 items-center gap-2 rounded-sm border px-2.5 font-mono text-xs tracking-widest uppercase transition-colors sm:px-3 ${
        ligado ? "border-destaque text-destaque" : "border-borda text-suave hover:text-foreground"
      }`}
    >
      <span aria-hidden="true" className="flex h-3 items-end gap-[2px]">
        {[0, 1, 2].map((i) => (
          <span
            key={i}
            className={`w-[3px] bg-current ${ligado ? "barra-som" : ""}`}
            style={{ height: ligado ? undefined : "3px", animationDelay: `${i * 0.15}s` }}
          />
        ))}
      </span>
      <span aria-hidden="true" className="whitespace-nowrap">
        <span className="hidden sm:inline">Som </span>
        <PeaoDoO ligado={ligado} />
        {ligado ? "N" : "FF"}
      </span>
    </button>
  );
}
