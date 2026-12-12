import type { Metadata } from "next";
import Link from "next/link";
import { BarraDoPlacar } from "@/components/BarraDoPlacar";
import { estatisticasPorFamilia, todasAsPartidas } from "@/lib/indice";

export const metadata: Metadata = {
  title: "Aberturas",
  description: "As aberturas que o GM Krikor enfrentou no SleepRun, agrupadas por família, com o aproveitamento em cada uma.",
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
      <ul className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {familias.map(({ familia, partidas, placar, aproveitamento, variacoes }) => (
          <li key={familia.slug}>
            <Link href={`/aberturas/${familia.slug}/`} className="cartao block h-full p-5">
              <h2 className="font-display text-xl font-semibold">{familia.nome}</h2>
              <p className="mt-1 text-sm text-suave">
                {partidas.length} partidas
                {aproveitamento !== null && <> · aproveitamento de {aproveitamento}%</>}
              </p>
              <div className="mt-3">
                <BarraDoPlacar placar={placar} />
              </div>
              <p className="mt-4 text-sm text-suave">
                Mais frequente: <span className="text-foreground">{variacoes[0]?.nome}</span>
              </p>
            </Link>
          </li>
        ))}
      </ul>
    </>
  );
}
