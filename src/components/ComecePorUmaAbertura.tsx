import Link from "next/link";
import type { Entrada } from "@/lib/entradas";
import { TabuleiroSvg } from "./TabuleiroSvg";

/** Faixa da home: seis aberturas para começar a estudar, com o número de partidas de cada uma. */
export function ComecePorUmaAbertura({ entradas }: { entradas: Entrada[] }) {
  return (
    <section aria-labelledby="titulo-entradas" className="pt-12">
      <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-2">
        <h2 id="titulo-entradas" className="font-display text-3xl uppercase sm:text-5xl">
          Comece por uma abertura
        </h2>
        <Link href="/aberturas/" className="relative z-10 inline-flex min-h-11 items-center underline underline-offset-4 hover:text-destaque">
          Ver todas as aberturas
        </Link>
      </div>
      <ul className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        {entradas.map((e) => (
          <li key={e.nome}>
            <Link href={e.href} className="cartao group flex h-full flex-col p-3">
              <TabuleiroSvg posicao={e.posicao} spriteNaPagina className="block w-full" />
              <span className="mt-3 font-display text-xl leading-tight uppercase group-hover:text-destaque">{e.nome}</span>
              {e.detalhe && <span className="text-xs text-suave">{e.detalhe}</span>}
              <span className="mt-auto pt-1 font-mono text-sm text-suave">{e.partidas} partidas</span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
