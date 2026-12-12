"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { guardarFiltros } from "@/lib/rotas";

/**
 * Espelha os filtros da página no endereço (`?q=...&t=3`), sem criar entrada nova no histórico.
 * Assim, quem abre um episódio e volta (ou recarrega, ou copia o link) encontra a busca como deixou.
 * Valores vazios ficam de fora para o endereço continuar curto.
 */
export function useFiltrosNaUrl(valores: Record<string, string>): void {
  const rota = usePathname();
  const chave = JSON.stringify(valores);
  useEffect(() => {
    const params = new URLSearchParams();
    for (const [nome, valor] of Object.entries(JSON.parse(chave) as Record<string, string>)) {
      if (valor) params.set(nome, valor);
    }
    const busca = params.size > 0 ? `?${params.toString()}` : "";
    window.history.replaceState(window.history.state, "", `${window.location.pathname}${busca}${window.location.hash}`);
    guardarFiltros(rota, busca);
  }, [rota, chave]);
}
