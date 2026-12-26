import type { Metadata } from "next";
import Link from "next/link";
import { ProgressoDaAbertura } from "@/components/ProgressoDaAbertura";
import { PecaDaCor } from "@/components/Selos";
import { TituloDePagina } from "@/components/TituloDePagina";
import { TabuleiroSvg } from "@/components/TabuleiroSvg";
import { canonico } from "@/lib/enderecos";
import { estatisticasPorFamilia, todasAsPartidas } from "@/lib/indice";
import { linhasDaFamilia } from "@/lib/linhasDeAbertura";
import { resumoDaAbertura } from "@/lib/resumoDaAbertura";
import { TEMPORADAS } from "@/lib/temporadas";

export const metadata: Metadata = {
  title: "Aberturas de xadrez com partidas em vídeo do GM Krikor",
  description: "As aberturas que o GM Krikor enfrentou no SleepReRun, com partidas, faixa de rating, horas de vídeo e a cor que ele mais jogou.",
  alternates: canonico("/aberturas/"),
};

const GRADE = "grid-cols-[3.5rem_minmax(0,1fr)] gap-x-4 gap-y-1 lg:grid-cols-[3.5rem_minmax(0,1fr)_26rem_10rem] lg:gap-x-6";

/** Um dado do catálogo. O rótulo só é visível onde o valor sozinho não se explica (celular: "266 partidas"). */
function Dado({ rotulo, unidade, children }: { rotulo: string; unidade?: string; children: React.ReactNode }) {
  return (
    <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
      <span className="sr-only">{rotulo}: </span>
      {children}
      {unidade && <span aria-hidden="true" className="lg:hidden">{unidade}</span>}
    </span>
  );
}

export default function PaginaDeAberturas() {
  const familias = estatisticasPorFamilia(todasAsPartidas());
  return (
    <>
      <TituloDePagina caderno="aberturas" titulo="Aberturas">
        <p>Da mais jogada para a menos jogada nas {TEMPORADAS.length} temporadas.</p>
      </TituloDePagina>

      {/* Os nomes das colunas aparecem uma vez; em cada linha ficam só para o leitor de tela. */}
      <div aria-hidden="true" className={`mt-8 hidden pb-2 font-meta text-xs text-suave lg:grid ${GRADE}`}>
        <span className="col-start-3 grid grid-cols-[5rem_7rem_5rem_1fr] gap-x-4">
          <span>Partidas</span>
          <span>Rating</span>
          <span>Vídeo</span>
          <span>Krikor</span>
        </span>
      </div>
      <ol className="border-t border-borda max-lg:mt-6">
        {familias.map(({ familia, partidas }) => {
          const linha = linhasDaFamilia(familia.slug)[0];
          const r = resumoDaAbertura(partidas);
          return (
            <li key={familia.slug} data-revela>
              <Link
                href={`/aberturas/${familia.slug}/`}
                className={`linha-clicavel group grid items-center border-b border-borda py-3 transition-colors hover:bg-card ${GRADE}`}
              >
                {linha ? (
                  <TabuleiroSvg posicao={linha.posicoes.at(-1) ?? ""} className="tabuleiro-quieto row-span-2 w-14 lg:row-span-1" />
                ) : (
                  <span className="row-span-2 block aspect-square w-14 border lg:row-span-1 border-borda" aria-hidden="true" />
                )}
                <span className="font-display text-xl leading-tight transition-colors group-hover:text-destaque">{familia.nome}</span>
                <span className="col-start-2 flex flex-wrap gap-x-4 gap-y-0.5 font-meta text-sm text-suave lg:col-start-auto lg:grid lg:grid-cols-[5rem_7rem_5rem_1fr]">
                  <Dado rotulo="Partidas" unidade="partidas">{r.partidas}</Dado>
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
                <span className="col-start-2 empty:hidden lg:col-start-auto">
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
