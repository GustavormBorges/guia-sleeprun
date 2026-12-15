import type Lenis from "lenis";

/** A instância da rolagem suave, quando ativa (sem ela, a rolagem é a nativa). */
let atual: Lenis | null = null;

export function definirRolagem(lenis: Lenis | null): void {
  atual = lenis;
}

/** Rola até `y` (em px a partir do topo), com a rolagem suave se ela estiver ligada. */
export function rolarPara(y: number): void {
  if (atual) atual.scrollTo(y, { duration: 1.1 });
  else window.scrollTo({ top: y, behavior: "smooth" });
}
