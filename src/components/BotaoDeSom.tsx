"use client";

import { useSyncExternalStore } from "react";
import { aoMudarSom, definirSom, somLigado } from "@/lib/som";
import { Peao } from "./Peao";

/** "SOM ON / SOM OFF" no cabeçalho: o "O" é um peão (em pé ligado, de cabeça para baixo desligado). */
export function BotaoDeSom() {
  const ligado = useSyncExternalStore(aoMudarSom, somLigado, () => false);
  return (
    <button
      type="button"
      onClick={() => definirSom(!ligado)}
      aria-pressed={ligado}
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
      {/* Nome acessível "Som ON"/"Som OFF", igual ao texto visível (o "O" é o peão). */}
      <span className="whitespace-nowrap">
        <span className="sr-only sm:not-sr-only">Som </span>
        <span className="sr-only">{ligado ? "ON" : "OFF"}</span>
        <span aria-hidden="true">
          <Peao emPe={ligado} />
          {ligado ? "N" : "FF"}
        </span>
      </span>
    </button>
  );
}
