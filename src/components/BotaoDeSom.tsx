"use client";

import { useSyncExternalStore } from "react";
import { aoMudarSom, definirSom, somLigado } from "@/lib/som";

/** "SOM OFF / SOM ON" no cabeçalho, com barrinhas de equalizador quando ligado. */
export function BotaoDeSom() {
  const ligado = useSyncExternalStore(aoMudarSom, somLigado, () => false);
  return (
    <button
      type="button"
      onClick={() => definirSom(!ligado)}
      aria-pressed={ligado}
      aria-label={ligado ? "Som ligado (clique para desligar)" : "Som desligado (clique para ligar)"}
      data-som-silencio
      className={`flex h-10 shrink-0 items-center gap-2 rounded-sm border px-2.5 sm:px-3 font-mono text-xs tracking-widest uppercase transition-colors ${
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
      <span aria-hidden="true">
        Som<span className="hidden sm:inline"> {ligado ? "on" : "off"}</span>
      </span>
    </button>
  );
}
