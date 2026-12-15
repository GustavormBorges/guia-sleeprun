"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { pularPara } from "@/lib/rolagem";
import { guardarRolagem, registrarRota, rolagemParaRestaurar } from "@/lib/rotas";

/** Não mostra nada: lembra por onde a pessoa passou e devolve a rolagem quando ela volta a uma lista. */
export function RastreadorDeRota() {
  const rota = usePathname();
  const primeira = useRef(true);
  const atual = useRef(rota);

  useEffect(() => {
    atual.current = rota;
    registrarRota(rota, primeira.current);
    primeira.current = false;

    const y = rolagemParaRestaurar(rota);
    if (y === null) return;
    // A lista pode demorar um instante para ficar alta o bastante; tenta por meio segundo.
    let tentativas = 0;
    let quadro = 0;
    const tentar = () => {
      pularPara(y);
      tentativas += 1;
      if (Math.abs(window.scrollY - y) > 2 && tentativas < 30) quadro = requestAnimationFrame(tentar);
    };
    quadro = requestAnimationFrame(tentar);
    return () => cancelAnimationFrame(quadro);
  }, [rota]);

  useEffect(() => {
    // Ao clicar em qualquer link, guarda onde a página estava rolada (a navegação começa depois disso).
    const aoClicar = () => guardarRolagem(atual.current, window.scrollY);
    document.addEventListener("click", aoClicar, true);
    return () => document.removeEventListener("click", aoClicar, true);
  }, []);

  return null;
}
