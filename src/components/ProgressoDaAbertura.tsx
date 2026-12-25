"use client";

import { BarraDeProgresso } from "./BarraDeProgresso";
import { useVistos } from "./useVistos";

/** Quanto da abertura a pessoa já viu. `soSeComecou`: no catálogo, só aparece para quem já começou. */
export function ProgressoDaAbertura({ ids, soSeComecou = false }: { ids: string[]; soSeComecou?: boolean }) {
  const vistos = useVistos();
  const vistas = ids.filter((id) => vistos.has(id)).length;
  if (soSeComecou && vistas === 0) return null;
  return <BarraDeProgresso vistas={vistas} total={ids.length} />;
}
