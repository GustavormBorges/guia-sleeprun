import Link from "next/link";
import type { ReactNode } from "react";
import { LinhaDeEdicao } from "./LinhaDeEdicao";

/** Topo das páginas internas: título gigante em Playfair (manchete) e o texto de apoio ao lado. */
export function TituloDePagina({
  titulo,
  children,
  voltar,
  caderno,
}: {
  titulo: string;
  children?: ReactNode;
  voltar?: { href: string; rotulo: string };
  /** Seção do "jornal" na linha de edição acima do título (ex.: "Aberturas"). */
  caderno?: string;
}) {
  // Títulos longos ("Roque e segurança do rei") ficam menores e com o texto embaixo, não ao lado.
  const longo = titulo.length > 14;
  return (
    <>
      {caderno && (
        <LinhaDeEdicao
          esquerda={`Guia SleepReRun · Caderno de ${caderno}`}
          direita="Edição especial · 7 temporadas"
        />
      )}
      <header
        className={`grid gap-6 ${longo ? "" : "lg:grid-cols-[auto_1fr] lg:items-end lg:gap-16"}`}
      >
        <div>
          {voltar && (
            <Link
              href={voltar.href}
              className="relative z-10 mb-1 inline-flex min-h-11 items-center font-mono text-xs tracking-widest text-suave uppercase hover:text-foreground"
            >
              ← {voltar.rotulo}
            </Link>
          )}
          <h1
            className={`font-display leading-[0.85] uppercase ${
              longo
                ? "max-w-5xl text-[clamp(2.25rem,6vw,5rem)]"
                : "text-[clamp(2.75rem,10vw,8rem)] leading-[0.85]"
            }`}
          >
            {titulo}
          </h1>
        </div>
        {children && (
          <div className="max-w-xl space-y-3 text-suave">{children}</div>
        )}
      </header>
    </>
  );
}
