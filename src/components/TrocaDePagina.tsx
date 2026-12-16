"use client";

import { usePathname, useRouter } from "next/navigation";
import { useEffect, useLayoutEffect, useRef } from "react";
import { tocar } from "@/lib/som";

const BASE = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

const movimentoLiberado = () => matchMedia("(prefers-reduced-motion: no-preference)").matches;

/** Destino interno de um clique em link, sem o basePath; null se o clique deve seguir normal. */
function destinoDoClique(e: MouseEvent): string | null {
  if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return null;
  const a = (e.target as Element | null)?.closest("a[href]");
  // Só as abas do site (cabeçalho e menu do celular) viram a página; os outros links trocam direto.
  if (!(a instanceof HTMLAnchorElement) || !a.closest("header, #menu-celular")) return null;
  if ((a.target && a.target !== "_self") || a.hasAttribute("download")) return null;
  const url = new URL(a.href, location.href);
  if (url.origin !== location.origin || !url.pathname.startsWith(`${BASE}/`)) return null;
  // Mesma página (âncora ou só filtros no endereço): sem virada.
  if (url.pathname === location.pathname) return null;
  return url.pathname.slice(BASE.length) + url.search + url.hash;
}

/**
 * Troca de página pelas abas (cabeçalho e menu) como uma folha de livro virando: a própria página atual vira para a esquerda,
 * presa pela borda esquerda, e revela a página nova por baixo. Usa a View Transitions API do
 * navegador (a animação está em globals.css, nos seletores ::view-transition); onde ela não existe
 * ou com menos movimento, a página troca direto.
 */
export function TrocaDePagina() {
  const rota = usePathname();
  const roteador = useRouter();
  const terminar = useRef<(() => void) | null>(null);

  // Página nova no DOM: libera a virada (a captura da página nova acontece depois disto).
  useLayoutEffect(() => {
    terminar.current?.();
    terminar.current = null;
  }, [rota]);

  useEffect(() => {
    const aoClicar = (e: MouseEvent) => {
      const destino = destinoDoClique(e);
      if (destino === null || !movimentoLiberado() || !document.startViewTransition) return;
      e.preventDefault();
      if (terminar.current) return; // já virando
      // O som do jornal entra logo depois do clique, baixinho, para não cobrir a tecla.
      window.setTimeout(() => tocar("cortina"), 70);
      document.startViewTransition(
        () =>
          new Promise<void>((resolver) => {
            const reserva = window.setTimeout(() => {
              terminar.current = null;
              resolver();
            }, 3000);
            terminar.current = () => {
              window.clearTimeout(reserva);
              resolver();
            };
            roteador.push(destino);
          }),
      );
    };
    document.addEventListener("click", aoClicar, true);
    return () => document.removeEventListener("click", aoClicar, true);
  }, [roteador]);

  return null;
}
