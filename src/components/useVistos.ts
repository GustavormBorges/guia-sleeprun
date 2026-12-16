"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import type { OrdemDosVideos } from "@/lib/ordemDosVideos";
import {
  aoMudarVistos,
  carregarOrdem,
  vistosAgora,
  vistosNoServidor,
} from "@/lib/vistos";

/** Vídeos vistos neste navegador (vazio no HTML estático). */
export function useVistos(): ReadonlySet<string> {
  return useSyncExternalStore(aoMudarVistos, vistosAgora, vistosNoServidor);
}

/** A lista fixa dos vídeos, ou null enquanto carrega (ou se falhar). */
export function useOrdemDosVideos(): OrdemDosVideos | null {
  const [ordem, setOrdem] = useState<OrdemDosVideos | null>(null);
  useEffect(() => {
    let vivo = true;
    carregarOrdem()
      .then((o) => vivo && setOrdem(o))
      .catch(() => {});
    return () => {
      vivo = false;
    };
  }, []);
  return ordem;
}
