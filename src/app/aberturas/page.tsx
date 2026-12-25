import type { Metadata } from "next";
import Link from "next/link";
import { LinhaDeEdicao } from "@/components/LinhaDeEdicao";
import { PecaDaCor } from "@/components/Selos";
import { TabuleiroSvg } from "@/components/TabuleiroSvg";
import { linhasDaFamilia } from "@/lib/linhasDeAbertura";
import { estatisticasPorFamilia, todasAsPartidas } from "@/lib/indice";
import { lancesEmPortugues } from "@/lib/traduzirAbertura";

export const metadata: Metadata = {
  title: "Aberturas",
  description: "As aberturas que o GM Krikor enfrentou no SleepReRun, agrupadas por família, com quantas foram de brancas e de pretas e os sistemas mais jogados.",
};

export default function PaginaDeAberturas() {
  const familias = estatisticasPorFamilia(todasAsPartidas());
  return (
    <>
      <LinhaDeEdicao esquerda="Guia SleepReRun · Caderno de aberturas" direita="Edição especial · 7 temporadas" />
      <header className="grid gap-6 lg:grid-cols-[auto_1fr] lg:items-end lg:gap-16">
        <h1 className="font-display text-[clamp(2.75rem,10vw,8rem)] leading-[0.85] uppercase">Aberturas</h1>
        <p className="max-w-xl text-suave">
          As partidas das 7 temporadas agrupadas em {familias.length} famílias, da mais enfrentada para a
          menos. Em cada uma: quantas o Krikor jogou de brancas e de pretas, os sistemas mais jogados e todas as partidas.
        </p>
      </header>

      <ol className="mt-10 border-t border-borda">
        {familias.map(({ familia, partidas, variacoes, grupos }, i) => {
          const linha = linhasDaFamilia(familia.slug)[0];
          const sistemas = grupos.filter((g) => g.id !== "outras").slice(0, 3);
          return (
            <li key={familia.slug} data-revela>
              <Link
                href={`/aberturas/${familia.slug}/`}
                className="linha-clicavel group grid grid-cols-[2.5rem_3rem_1fr] items-center gap-x-4 border-b border-borda py-4 transition-colors hover:bg-card-alto md:grid-cols-[3.5rem_3rem_1fr]"
              >
                <span className="font-mono text-sm text-suave transition-colors group-hover:text-destaque">
                  #{String(i + 1).padStart(2, "0")}
                </span>
                {linha ? (
                  <TabuleiroSvg posicao={linha.posicoes.at(-1) ?? ""} className="w-12" />
                ) : (
                  <span className="block aspect-square w-12 border border-borda" aria-hidden="true" />
                )}
                <span className="min-w-0">
                  <span className="block font-display text-xl leading-tight uppercase transition-colors group-hover:text-destaque sm:text-2xl">
                    {familia.nome}
                  </span>
                  <span className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1 font-mono text-xs text-suave">
                    <span>
                      <strong className="text-foreground">{partidas.length}</strong> {partidas.length === 1 ? "partida" : "partidas"}
                    </span>
                    {(["brancas", "pretas"] as const).map((cor) => (
                      <span key={cor} className="inline-flex items-center gap-1.5">
                        <span aria-hidden="true" className="inline-flex">
                          <PecaDaCor cor={cor} />
                        </span>
                        {partidas.filter((p) => p.cor === cor).length} de {cor}
                      </span>
                    ))}
                  </span>
                  <span className="mt-1 block text-sm text-suave">
                    {sistemas.length > 0
                      ? sistemas.map((g) => `${g.nome}: ${g.partidas}`).join(" · ")
                      : variacoes[0] && `Mais frequente: ${lancesEmPortugues(variacoes[0].nome)}`}
                  </span>
                </span>
              </Link>
            </li>
          );
        })}
      </ol>
    </>
  );
}
