import Link from "next/link";
import { familiaDaAbertura } from "@/lib/aberturas";
import type { Temporada } from "@/lib/dados";
import { contarVideos } from "@/lib/dados";
import { placar, plural } from "@/lib/placar";
import { formatarTimer } from "@/lib/timer";
import { BarraDoPlacar } from "./BarraDoPlacar";
import { LinhaDeEdicao } from "./LinhaDeEdicao";
import { ProgressoDaTemporada } from "./ProgressoDaTemporada";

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
 * Topo da página da temporada como primeira página de jornal (Gazeta do xadrez): linha de edição,
 * o número gigante, manchete com a subida de rating, linha fina com capitular e uma faixa de colunas
 * com os números da temporada.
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
      <LinhaDeEdicao
        esquerda={`Guia SleepReRun · Edição nº ${n}`}
        direita={`${temporada.primeiraData} a ${temporada.ultimaData}`}
      />
      {/* z-10: o "T4" gigante, de linha curta, cobria o link e engolia o clique. */}
      <Link href="/temporada/" className="relative z-10 inline-flex min-h-11 items-center font-mono text-xs tracking-widest text-suave uppercase hover:text-foreground">
        ← Todas as temporadas
      </Link>

      <div className="grid gap-6 lg:grid-cols-[auto_1fr] lg:items-end lg:gap-12">
        <h1 className="font-display text-[clamp(6rem,22vw,14rem)] leading-[0.78] uppercase">
          <span className="sr-only">Temporada </span>
          <span aria-hidden="true">T</span>
          {n}
        </h1>
        <div className="lg:border-l lg:border-borda lg:pl-12">
          <p className="font-mono text-xs tracking-widest text-destaque uppercase">Temporada {n} · Caderno de xadrez</p>
          {temRating && (
            <p className="mt-3 font-display text-[clamp(2.5rem,6vw,5.5rem)] leading-[0.9] uppercase">
              De {temporada.ratingMin} a {temporada.ratingMax}.
            </p>
          )}
        </div>
      </div>

      {/* Linha fina em duas colunas, com capitular, como o texto de abertura de uma matéria. */}
      <p className="mt-8 border-t border-borda pt-6 text-lg leading-relaxed text-foreground/90 first-letter:float-left first-letter:mt-1 first-letter:mr-3 first-letter:font-display first-letter:text-[4.2rem] first-letter:leading-[0.8] first-letter:text-destaque lg:columns-2 lg:gap-12">
        Em {videos} vídeos e {plural(temporada.totalPartidas, "partida", "partidas")}, o GM Krikor
        {temRating ? ` vai do rating ${temporada.ratingMin} ao ${temporada.ratingMax}` : " segue a subida"}, de{" "}
        {temporada.primeiraData} a {temporada.ultimaData}.
        {pl.total > 0 && (
          <span data-resultado>
            {` O placar da temporada fecha em ${plural(pl.vitorias, "vitória", "vitórias")}, ${plural(pl.empates, "empate", "empates")} e ${plural(pl.derrotas, "derrota", "derrotas")}.`}
          </span>
        )}
        {top && ` A abertura que mais apareceu foi ${top.nome}, em ${plural(top.n, "partida", "partidas")}.`}
      </p>

      {/* Faixa de colunas com os números da edição. */}
      <dl className="mt-8 grid grid-cols-2 border-y-4 border-double border-borda font-mono lg:grid-cols-4">
        <div className="border-r border-b border-borda p-4 lg:border-b-0">
          <dt className="text-[11px] tracking-widest text-suave uppercase">Tempo de vídeo</dt>
          <dd className="mt-1 text-xl text-destaque sm:text-2xl">{formatarTimer(segundos)}</dd>
        </div>
        <div className="border-b border-borda p-4 lg:border-r lg:border-b-0">
          <dt className="text-[11px] tracking-widest text-suave uppercase">Partidas</dt>
          <dd className="mt-1 text-xl sm:text-2xl">
            {temporada.totalPartidas}
            <span className="text-sm text-suave"> em {videos} vídeos</span>
          </dd>
        </div>
        <div className="border-r border-borda p-4">
          <dt className="text-[11px] tracking-widest text-suave uppercase">Placar</dt>
          <dd data-resultado className="mt-1 text-xl sm:text-2xl">
            {pl.total > 0 ? (
              <>
                <span className="text-vitoria">{pl.vitorias}V</span> <span className="text-empate">{pl.empates}E</span>{" "}
                <span className="text-derrota">{pl.derrotas}D</span>
              </>
            ) : (
              "—"
            )}
            <div className="mt-2">
              <BarraDoPlacar placar={pl} />
            </div>
          </dd>
        </div>
        <div className="p-4">
          <dt className="text-[11px] tracking-widest text-suave uppercase">Mais jogada</dt>
          <dd className="mt-1 text-sm sm:text-base">
            {top ? (
              <Link href={`/aberturas/${top.slug}/`} className="underline decoration-destaque/50 underline-offset-4 hover:text-destaque">
                {top.nome}
              </Link>
            ) : (
              "—"
            )}
          </dd>
        </div>
      </dl>
      <div className="mt-5">
        <ProgressoDaTemporada temporada={n} comLink />
      </div>
    </header>
  );
}
