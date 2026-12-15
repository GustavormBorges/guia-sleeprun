import type Lenis from "lenis";

/** A instância da rolagem suave, quando ativa (sem ela, a rolagem é a nativa). */
let atual: Lenis | null = null;

export function definirRolagem(lenis: Lenis | null): void {
  atual = lenis;
}

/** Pula direto para `y`, sem animação (ex.: devolver a rolagem de uma lista ao voltar). */
export function pularPara(y: number): void {
  if (atual) {
    // A página nova pode ser mais alta que a anterior: atualiza o limite antes de pular.
    atual.resize();
    atual.scrollTo(y, { immediate: true, force: true });
  }
  else window.scrollTo(0, y);
}

/** Rola até `y` (em px a partir do topo), com a rolagem suave se ela estiver ligada. */
export function rolarPara(y: number): void {
  if (atual) atual.scrollTo(y, { duration: 1.1 });
  else window.scrollTo({ top: y, behavior: "smooth" });
}
