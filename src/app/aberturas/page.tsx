import type { Metadata } from "next";
import Link from "next/link";
import { BarraDoPlacar } from "@/components/BarraDoPlacar";
import { TabuleiroSvg } from "@/components/TabuleiroSvg";
import { linhasDaFamilia } from "@/lib/linhasDeAbertura";
import { estatisticasPorFamilia, todasAsPartidas } from "@/lib/indice";
import { plural } from "@/lib/placar";

export const metadata: Metadata = {
  title: "Aberturas",
  description: "As aberturas que o GM Krikor enfrentou no SleepReRun, agrupadas por família, com o aproveitamento em cada uma.",
};

export default function PaginaDeAberturas() {
  const familias = estatisticasPorFamilia(todasAsPartidas());
  return (
    <>
      <h1 className="font-display text-4xl font-semibold">Aberturas</h1>
      <p className="mt-3 max-w-2xl text-suave">
        As partidas das 7 temporadas agrupadas por família de abertura. Em cada uma você vê o
        aproveitamento do Krikor, as variações mais frequentes e todas as partidas, com o link do
        episódio.
      </p>
      <p className="mt-3 text-sm text-suave">
        Barra = resultados do Krikor: <span className="text-vitoria">verde vitórias</span>, cinza
        empates, <span className="text-derrota">vermelho derrotas</span>.
      </p>
      <ul className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {familias.map(({ familia, partidas, placar, aproveitamento, variacoes }) => (
          <li key={familia.slug} className="adiado">
            <Link href={`/aberturas/${familia.slug}/`} className="cartao flex h-full gap-4 p-5">
              <div className="min-w-0 flex-1">
                <h2 className="font-display text-xl font-semibold">{familia.nome}</h2>
                <p className="mt-1 text-sm text-suave">
                  {plural(partidas.length, "partida", "partidas")}
                  {aproveitamento !== null && <> · aproveitamento de {aproveitamento}%</>}
                </p>
                <div className="mt-3">
                  <BarraDoPlacar placar={placar} />
                </div>
                <p className="mt-4 text-sm text-suave">
                  Mais frequente: <span className="text-foreground">{variacoes[0]?.nome}</span>
                </p>
              </div>
              {linhasDaFamilia(familia.slug)[0] && (
                <TabuleiroSvg
                  posicao={linhasDaFamilia(familia.slug)[0].posicoes.at(-1) ?? ""}
                  className="h-24 w-24 shrink-0 self-start rounded-md"
                />
              )}
            </Link>
          </li>
        ))}
      </ul>
    </>
  );
}
