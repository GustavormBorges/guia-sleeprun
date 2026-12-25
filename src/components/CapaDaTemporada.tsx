import Link from "next/link";
import { familiaDaAbertura } from "@/lib/aberturas";
import type { Temporada } from "@/lib/dados";
import { contarVideos } from "@/lib/dados";
import { placar } from "@/lib/placar";
import { formatarTimer } from "@/lib/timer";
import { FaixaDeNumeros } from "./FaixaDeNumeros";
import { ProgressoDaTemporada } from "./ProgressoDaTemporada";
import { ESTILO_TITULO, Voltar } from "./TituloDePagina";

/** Família de abertura que mais apareceu na temporada. */
function familiaMaisJogada(t: Temporada) {
  const contagem = new Map<string, { nome: string; slug: string; n: number }>();
  for (const ep of t.episodios) {
    for (const p of ep.partidas) {
      const f = familiaDaAbertura(p.abertura);
      const atual = contagem.get(f.slug) ?? { ...f, n: 0 };
      atual.n += 1;
      contagem.set(f.slug, atual);
    }
  }
  return [...contagem.values()].sort((a, b) => b.n - a.n)[0];
}

/**
 * Topo da página da temporada: título, subida de rating e os números numa faixa fina.
 */
export function CapaDaTemporada({ temporada, segundos }: { temporada: Temporada; segundos: number }) {
  const n = temporada.numero;
  const todas = temporada.episodios.flatMap((ep) => ep.partidas);
  const pl = placar(todas);
  const videos = contarVideos(temporada.episodios);
  const top = familiaMaisJogada(temporada);
  const temRating = temporada.ratingMin !== null && temporada.ratingMax !== null;

  return (
    <header>
      <Voltar href="/temporada/" rotulo="Todas as temporadas" />
      <h1 className={ESTILO_TITULO}>Temporada {n}</h1>
      {temRating && (
        <p className="mt-1 text-lg text-suave">
          De {temporada.ratingMin} a {temporada.ratingMax}, entre {temporada.primeiraData} e {temporada.ultimaData}.
        </p>
      )}
      <FaixaDeNumeros
        numeros={[
          ["Partidas", `${temporada.totalPartidas} em ${videos} vídeos`],
          ["Vídeo", formatarTimer(segundos)],
          ["Placar", pl.total > 0 ? `${pl.vitorias}V ${pl.empates}E ${pl.derrotas}D` : "—"],
          [
            "Mais jogada",
            top ? (
              <Link key="top" href={`/aberturas/${top.slug}/`} className="-my-3 inline-block py-3 underline decoration-suave/40 underline-offset-4 hover:text-destaque">
                {top.nome}
              </Link>
            ) : (
              "—"
            ),
          ],
        ]}
      >
        <ProgressoDaTemporada temporada={n} />
      </FaixaDeNumeros>
    </header>
  );
}
