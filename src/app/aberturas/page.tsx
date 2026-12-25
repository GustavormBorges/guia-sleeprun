import type { Metadata } from "next";
import Link from "next/link";
import { LinhaDeEdicao } from "@/components/LinhaDeEdicao";
import { ProgressoDaAbertura } from "@/components/ProgressoDaAbertura";
import { PecaDaCor } from "@/components/Selos";
import { TabuleiroSvg } from "@/components/TabuleiroSvg";
import { estatisticasPorFamilia, todasAsPartidas } from "@/lib/indice";
import { linhasDaFamilia } from "@/lib/linhasDeAbertura";
import { resumoDaAbertura } from "@/lib/resumoDaAbertura";

export const metadata: Metadata = {
  title: "Aberturas",
  description: "As aberturas que o GM Krikor enfrentou no SleepReRun, com partidas, faixa de rating, horas de vídeo e a cor que ele mais jogou.",
};

/** Um dado do catálogo: rótulo em cima, valor embaixo, sempre na mesma coluna. */
function Dado({ rotulo, children }: { rotulo: string; children: React.ReactNode }) {
  return (
    <span className="block">
      <span className="block text-[11px] tracking-widest text-suave uppercase">{rotulo}</span>
      <span className="mt-0.5 flex items-center gap-1.5 text-sm whitespace-nowrap">{children}</span>
    </span>
  );
}

export default function PaginaDeAberturas() {
  const familias = estatisticasPorFamilia(todasAsPartidas());
  return (
    <>
      <LinhaDeEdicao esquerda="Guia SleepReRun · Caderno de aberturas" />
      <header>
        <h1 className="font-display text-[clamp(2.75rem,10vw,8rem)] leading-[0.85] uppercase">Aberturas</h1>
        <p className="mt-4 max-w-xl text-suave">Da mais jogada para a menos jogada nas 7 temporadas.</p>
      </header>

      <ol className="mt-10 border-t border-borda">
        {familias.map(({ familia, partidas }) => {
          const linha = linhasDaFamilia(familia.slug)[0];
          const r = resumoDaAbertura(partidas);
          return (
            <li key={familia.slug} data-revela>
              <Link
                href={`/aberturas/${familia.slug}/`}
                className="linha-clicavel group grid grid-cols-[4rem_1fr] items-center gap-x-4 gap-y-3 border-b border-borda py-4 transition-colors hover:bg-card-alto lg:grid-cols-[4rem_minmax(0,1fr)_27rem_10rem] lg:gap-x-6"
              >
                {linha ? (
                  <TabuleiroSvg posicao={linha.posicoes.at(-1) ?? ""} className="w-16" />
                ) : (
                  <span className="block aspect-square w-16 border border-borda" aria-hidden="true" />
                )}
                <span className="font-display text-xl leading-tight uppercase transition-colors group-hover:text-destaque sm:text-2xl">{familia.nome}</span>
                <span className="col-span-2 grid grid-cols-2 gap-x-4 gap-y-3 font-mono sm:grid-cols-[5rem_7rem_5rem_1fr] lg:col-span-1">
                  <Dado rotulo="Partidas">{r.partidas}</Dado>
                  <Dado rotulo="Rating">{r.rating}</Dado>
                  <Dado rotulo="Vídeo">{r.horas}</Dado>
                  <Dado rotulo="Krikor">
                    {r.cor && (
                      <span aria-hidden="true" className="inline-flex">
                        <PecaDaCor cor={r.cor} />
                      </span>
                    )}
                    {r.cor ? `${r.porcentagemDaCor}% ${r.cor}` : "Meio a meio"}
                  </Dado>
                </span>
                <span className="col-span-2 empty:hidden lg:col-span-1">
                  <ProgressoDaAbertura ids={r.ids} soSeComecou />
                </span>
              </Link>
            </li>
          );
        })}
      </ol>
    </>
  );
}
