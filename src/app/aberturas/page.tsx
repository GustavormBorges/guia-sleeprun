import type { Metadata } from "next";
import Link from "next/link";
import { BarraDoPlacar } from "@/components/BarraDoPlacar";
import { LinhaDeEdicao } from "@/components/LinhaDeEdicao";
import { TabuleiroSvg } from "@/components/TabuleiroSvg";
import { linhasDaFamilia } from "@/lib/linhasDeAbertura";
import { estatisticasPorFamilia, todasAsPartidas } from "@/lib/indice";

export const metadata: Metadata = {
  title: "Aberturas",
  description: "As aberturas que o GM Krikor enfrentou no SleepReRun, agrupadas por família, com o aproveitamento em cada uma.",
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
          menos. Em cada uma: o aproveitamento do Krikor, as variações mais frequentes e todas as partidas.
        </p>
      </header>

      <div className="mt-10 hidden grid-cols-[3.5rem_3rem_1fr_6rem_6rem_10rem] gap-4 border-b border-borda pb-2 font-mono text-[11px] tracking-widest text-suave uppercase md:grid">
        <span>#</span>
        <span />
        <span>Família</span>
        <span className="text-right">Partidas</span>
        <span className="text-right">Aprov.</span>
        <span>
          <span className="text-vitoria">V</span> · E · <span className="text-derrota">D</span>
        </span>
      </div>
      <ol className="mt-2 border-t border-borda md:mt-0 md:border-t-0">
        {familias.map(({ familia, partidas, placar, aproveitamento, variacoes }, i) => {
          const linha = linhasDaFamilia(familia.slug)[0];
          return (
            <li key={familia.slug} data-revela>
              <Link
                href={`/aberturas/${familia.slug}/`}
                className="linha-clicavel group grid grid-cols-[2.5rem_3rem_1fr_auto] items-center gap-x-4 gap-y-1 border-b border-borda py-4 transition-colors hover:bg-card-alto md:grid-cols-[3.5rem_3rem_1fr_6rem_6rem_10rem]"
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
                  {variacoes[0] && (
                    <span className="mt-0.5 block truncate text-xs text-suave">Mais frequente: {variacoes[0].nome}</span>
                  )}
                </span>
                <span className="text-right font-mono text-sm">
                  {partidas.length}
                  <span className="text-suave md:hidden"> · {aproveitamento ?? "–"}%</span>
                </span>
                <span className="hidden text-right font-mono text-sm md:block">
                  {aproveitamento === null ? "–" : `${aproveitamento}%`}
                </span>
                <span className="hidden md:block">
                  <BarraDoPlacar placar={placar} />
                </span>
              </Link>
            </li>
          );
        })}
      </ol>
    </>
  );
}
