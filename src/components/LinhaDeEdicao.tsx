import type { ReactNode } from "react";

/**
 * Faixa de cabeçalho de jornal (Gazeta do xadrez): régua grossa em cima, fina embaixo,
 * texto miúdo em mono dos dois lados, como a linha de edição de uma primeira página.
 */
export function LinhaDeEdicao({
  esquerda,
  direita,
}: {
  esquerda: ReactNode;
  direita?: ReactNode;
}) {
  return (
    <div className="mb-8 flex items-baseline justify-between gap-4 border-t-[3px] border-b border-foreground/80 py-1.5 font-mono text-[11px] tracking-widest text-suave uppercase sm:text-xs">
      <span className="truncate">{esquerda}</span>
      {direita && <span className="hidden shrink-0 sm:inline">{direita}</span>}
    </div>
  );
}
