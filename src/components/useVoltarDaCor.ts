import { useEffect, useEffectEvent } from "react";
import { corDoEndereco, type CorCurta } from "@/lib/busca";

/**
 * Faz o Voltar e o Avançar do navegador desfazerem a escolha da cor. Devolve a função que marca o
 * ponto no histórico, a chamar antes de trocar; `useFiltrosNaUrl` escreve a cor nova nessa entrada.
 * Só a cor volta: os outros filtros continuam como a pessoa deixou.
 */
export function useVoltarDaCor(aoVoltar: (cor: CorCurta | "") => void): () => void {
  const restaurar = useEffectEvent(aoVoltar);
  useEffect(() => {
    const pagina = window.location.pathname;
    const aoNavegar = () => {
      if (window.location.pathname === pagina) restaurar(corDoEndereco(new URLSearchParams(window.location.search)));
    };
    window.addEventListener("popstate", aoNavegar);
    return () => window.removeEventListener("popstate", aoNavegar);
  }, []);
  return () => window.history.pushState(window.history.state, "", window.location.href);
}
