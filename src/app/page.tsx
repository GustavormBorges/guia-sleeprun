import Link from "next/link";
import { carregarTemporadas } from "@/lib/dados";

export default function Home() {
  const temporadas = carregarTemporadas();
  const total = temporadas.reduce((soma, t) => soma + t.totalPartidas, 0);

  return (
    <>
      <h1 className="text-3xl font-bold">Guia SleepRun do GM Krikor</h1>
      <p className="mt-3 max-w-2xl text-suave">
        Todas as partidas das temporadas 1 a 7 da série, organizadas por temporada e por
        episódio, com o link do vídeo de cada uma. São {total} partidas no total.
      </p>

      <ul className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {temporadas.map((t) => (
          <li key={t.numero}>
            <Link
              href={`/temporada/${t.numero}/`}
              className="block h-full rounded-lg border border-borda bg-card p-5 transition-colors hover:border-destaque"
            >
              <h2 className="text-xl font-semibold">Temporada {t.numero}</h2>
              <p className="mt-1 text-sm text-suave">
                {t.primeiraData} a {t.ultimaData}
              </p>
              <dl className="mt-4 grid grid-cols-3 gap-2 text-sm">
                <div>
                  <dt className="text-suave">Partidas</dt>
                  <dd className="font-medium">{t.totalPartidas}</dd>
                </div>
                <div>
                  <dt className="text-suave">Vídeos</dt>
                  <dd className="font-medium">{t.episodios.length}</dd>
                </div>
                <div>
                  <dt className="text-suave">Rating</dt>
                  <dd className="font-medium">
                    {t.ratingMin}–{t.ratingMax}
                  </dd>
                </div>
              </dl>
            </Link>
          </li>
        ))}
      </ul>
    </>
  );
}
