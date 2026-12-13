import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { LinhaDaBusca } from "@/components/LinhaDePartida";
import { VideoDoYoutube } from "@/components/VideoDoYoutube";
import { VoltarDoEpisodio } from "@/components/VoltarDoEpisodio";
import { idDoVideo, temResumo } from "@/lib/conteudo";
import { TEMPORADAS, carregarTemporada, faixaDeRating } from "@/lib/dados";
import { linkDaPartida, segundoDaPartida } from "@/lib/falas";
import { paraItemDaBusca, todasAsPartidas } from "@/lib/indice";
import { descreverPlacar, placar } from "@/lib/placar";

export const dynamicParams = false;

/** Só as temporadas que já têm conteúdo geram páginas de episódio. */
export function generateStaticParams() {
  return TEMPORADAS.flatMap((n) =>
    carregarTemporada(n)
      .episodios.filter((ep) => temResumo(ep.conteudo))
      .map((ep) => ({ n: String(n), e: String(ep.numero) })),
  );
}

export async function generateMetadata(
  props: PageProps<"/temporada/[n]/episodio/[e]">,
): Promise<Metadata> {
  const { n, e } = await props.params;
  const ep = carregarTemporada(Number(n)).episodios.find((x) => String(x.numero) === e);
  return { title: `Episódio ${e} da temporada ${n}: ${ep?.conteudo?.titulo ?? ""}` };
}

function Lista({ titulo, itens, numerada = false }: { titulo: string; itens: string[]; numerada?: boolean }) {
  return (
    <section className="cartao p-6">
      <h2 className="font-display text-2xl font-semibold">{titulo}</h2>
      <ul className="mt-4 space-y-3">
        {itens.map((item, i) => (
          <li key={item} className="flex gap-3">
            <span
              aria-hidden="true"
              className={
                numerada
                  ? "mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-destaque/15 text-sm font-semibold text-destaque"
                  : "mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full bg-destaque"
              }
            >
              {numerada ? i + 1 : ""}
            </span>
            <span>{item}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}

function Fase({ nome, texto, ultima }: { nome: string; texto: string; ultima: boolean }) {
  return (
    <li className="relative pl-8">
      <span aria-hidden="true" className="absolute top-1.5 left-0 h-3 w-3 rounded-full bg-destaque" />
      {!ultima && <span aria-hidden="true" className="absolute top-5 bottom-[-1.5rem] left-[5px] w-px bg-borda" />}
      <h3 className="font-medium">{nome}</h3>
      <p className="mt-1 text-suave">{texto}</p>
    </li>
  );
}

export default async function PaginaEpisodio(props: PageProps<"/temporada/[n]/episodio/[e]">) {
  const { n, e } = await props.params;
  const temporada = carregarTemporada(Number(n));
  const indice = temporada.episodios.findIndex((x) => String(x.numero) === e);
  const ep = temporada.episodios[indice];
  const c = ep?.conteudo;
  if (!ep || !temResumo(c)) notFound();

  const anterior = [...temporada.episodios.slice(0, indice)].reverse().find((x) => temResumo(x.conteudo)) ?? null;
  const proximo = temporada.episodios.slice(indice + 1).find((x) => temResumo(x.conteudo)) ?? null;
  const faixa = faixaDeRating(ep);
  const pl = placar(ep.partidas);
  const partidas = todasAsPartidas()
    .filter((p) => p.temporada === Number(n) && p.episodio === ep.numero)
    .map(paraItemDaBusca);
  const idVideo = idDoVideo(ep.linkVideo);
  // Se a primeira partida só começa depois de uma introdução, o vídeo já abre nela.
  const inicioDaPrimeira = ep.partidas[0]?.inicio;
  const linkDoVideo = inicioDaPrimeira === undefined ? ep.linkVideo : linkDaPartida(ep.linkVideo, inicioDaPrimeira);

  return (
    <>
      <VoltarDoEpisodio
        temporada={Number(n)}
        rota={`/temporada/${n}/episodio/${ep.numero}/`}
        hrefDaTemporada={`/temporada/${n}/#episodio-${ep.numero}`}
      />
      <p className="mt-4 text-sm font-medium tracking-widest text-destaque uppercase">
        Temporada {n} · Episódio {ep.numero}
      </p>
      <h1 className="mt-2 max-w-4xl font-display text-4xl leading-tight font-semibold sm:text-5xl">
        {c.titulo}
      </h1>
      <p className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-suave">
        {faixa && <span>Rating do Krikor: {faixa}</span>}
        <span>{ep.partidas[0]?.data}</span>
        {pl.total > 0 && <span>{descreverPlacar(pl)}</span>}
        <a href={linkDoVideo} target="_blank" rel="noopener noreferrer" className="text-destaque underline">
          Abrir no YouTube
        </a>
      </p>

      {idVideo && (
        <div className="mt-8 max-w-3xl">
          <VideoDoYoutube
            id={idVideo}
            titulo={c.titulo}
            inicio={inicioDaPrimeira === undefined ? 0 : segundoDaPartida(inicioDaPrimeira)}
          />
        </div>
      )}

      <h2 className="mt-12 font-display text-2xl font-semibold">
        {ep.partidas.length === 1 ? "A partida" : `As ${ep.partidas.length} partidas`}
      </h2>
      <ol className="mt-4 divide-y divide-borda/60">
        {partidas.map((item) => (
          <LinhaDaBusca key={item.lp} item={item} semEpisodio />
        ))}
      </ol>

      <div className="mt-12 space-y-6">
        <Lista titulo="Regras de ouro" itens={c.regrasDeOuro} numerada />
        <div className="grid gap-6 lg:grid-cols-2">
          <Lista titulo="Erros comuns do adversário" itens={c.errosDoAdversario} />
          <Lista titulo="Padrões táticos e estratégicos" itens={c.padroes} />
        </div>
        <section className="cartao p-6">
          <h2 className="font-display text-2xl font-semibold">Fases do jogo</h2>
          <ol className="mt-5 space-y-6">
            <Fase nome="Abertura" texto={c.fases.abertura} ultima={false} />
            <Fase nome="Meio-jogo" texto={c.fases.meioJogo} ultima={false} />
            <Fase nome="Final" texto={c.fases.final} ultima />
          </ol>
        </section>
      </div>

      <p className="mt-8 text-sm text-suave">
        Resumo baseado no guia de lucascmrg, usado com permissão. Veja os{" "}
        <Link href="/creditos/" className="underline">
          créditos
        </Link>
        .
      </p>

      <nav className="mt-10 grid gap-4 sm:grid-cols-2" aria-label="Episódios">
        {anterior ? (
          <Link href={`/temporada/${n}/episodio/${anterior.numero}/`} className="cartao block p-4">
            <span className="text-sm text-suave">← Episódio {anterior.numero}</span>
            <span className="mt-1 block font-medium">{anterior.conteudo?.titulo}</span>
          </Link>
        ) : (
          <span />
        )}
        {proximo ? (
          <Link href={`/temporada/${n}/episodio/${proximo.numero}/`} className="cartao block p-4 sm:text-right">
            <span className="text-sm text-suave">Episódio {proximo.numero} →</span>
            <span className="mt-1 block font-medium">{proximo.conteudo?.titulo}</span>
          </Link>
        ) : (
          <span />
        )}
      </nav>
    </>
  );
}
