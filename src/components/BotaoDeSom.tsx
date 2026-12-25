"use client";

import { useSyncExternalStore } from "react";
import { aoMudarSom, definirSom, somLigado } from "@/lib/som";

/** Liga e desliga o som das peças: no cabeçalho do desktop e no menu do celular. */
export function BotaoDeSom() {
  const ligado = useSyncExternalStore(aoMudarSom, somLigado, () => false);
  return (
    <button
      type="button"
      onClick={() => definirSom(!ligado)}
      aria-pressed={ligado}
      data-som-silencio
      className={`flex h-11 shrink-0 items-center gap-2 cursor-pointer rounded-sm px-2 font-meta text-xs transition-colors ${
        ligado ? "text-destaque" : "text-suave hover:text-foreground"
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
      <span className="whitespace-nowrap">Som {ligado ? "ligado" : "desligado"}</span>
    </button>
  );
}
