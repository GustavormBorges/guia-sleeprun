import type { Metadata } from "next";
import Link from "next/link";
import { carregarTemporadas, contarVideos } from "@/lib/dados";
import { estatisticasPorFamilia, todasAsPartidas } from "@/lib/indice";
import { plural } from "@/lib/placar";

export const metadata: Metadata = {
  title: "Temporadas",
  description: "As 7 temporadas do SleepReRun do GM Krikor, com período, faixa de rating e número de partidas.",
};

export default function PaginaDeTemporadas() {
  const temporadas = carregarTemporadas();
  const partidas = todasAsPartidas();
  return (
    <>
      <h1 className="font-display text-4xl font-semibold">Temporadas</h1>
      <p className="mt-3 text-suave">Escolha uma temporada para ver os episódios, as partidas e os resumos.</p>
      <ul className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {temporadas.map((t) => {
          const maisEnfrentada = estatisticasPorFamilia(
            partidas.filter((p) => p.temporada === t.numero),
          )[0];
          return (
            <li key={t.numero}>
              <Link href={`/temporada/${t.numero}/`} className="cartao block h-full p-5">
                <div className="flex items-baseline justify-between">
                  <h2 className="font-display text-2xl font-semibold">Temporada {t.numero}</h2>
                  <span className="text-sm text-suave">{contarVideos(t.episodios)} vídeos</span>
                </div>
                <p className="mt-1 text-base text-foreground/80">
                  {t.primeiraData} a {t.ultimaData}
                </p>
                <p className="mt-4 text-base text-foreground/80">
                  Rating <span className="text-foreground">{t.ratingMin}–{t.ratingMax}</span> ·{" "}
                  {plural(t.totalPartidas, "partida", "partidas")}
                </p>
                <p className="mt-1 text-base text-foreground/80 tabular-nums">
                  Pico {t.ratingMax ?? "–"}
                  {maisEnfrentada &&
                    ` · ${maisEnfrentada.familia.nome} ${maisEnfrentada.partidas.length}×`}
                </p>
              </Link>
            </li>
          );
        })}
      </ul>
    </>
  );
}
