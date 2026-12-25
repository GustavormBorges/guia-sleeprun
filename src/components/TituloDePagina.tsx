import Link from "next/link";
import type { ReactNode } from "react";
import { LinhaDeEdicao } from "./LinhaDeEdicao";

/** Tamanho dos títulos internos: menor que a manchete da home, para a tarefa da página aparecer logo. */
export const ESTILO_TITULO = "max-w-4xl font-display text-[clamp(1.875rem,4vw,3rem)] leading-tight text-balance";

type Props = {
  titulo: string;
  children?: ReactNode;
  voltar?: { href: string; rotulo: string };
  /** Seção do "jornal" acima do título (ex.: "aberturas"); com `voltar`, o caminho de volta já diz isso. */
  caderno?: string;
};

/** Topo das páginas internas: título em caixa mista e, embaixo, uma frase de apoio. */
export function TituloDePagina({ titulo, children, voltar, caderno }: Props) {
  return (
    <header>
      {voltar ? <Voltar {...voltar} /> : caderno && <LinhaDeEdicao>{`Caderno de ${caderno}`}</LinhaDeEdicao>}
      <h1 className={ESTILO_TITULO}>{titulo}</h1>
      {children && <div className="mt-2 max-w-2xl space-y-3 text-suave">{children}</div>}
    </header>
  );
}

export function Voltar({ href, rotulo }: { href: string; rotulo: string }) {
  return (
    <Link href={href} className="inline-flex min-h-11 items-center font-meta text-sm text-suave hover:text-foreground">
      ← {rotulo}
    </Link>
  );
}
