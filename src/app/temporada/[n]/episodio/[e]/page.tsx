import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AtalhosDeEpisodio } from "@/components/AtalhosDeEpisodio";
import { Ficha } from "@/components/Ficha";
import { LinhaDaBusca } from "@/components/LinhaDePartida";
import { VideoDoYoutube } from "@/components/VideoDoYoutube";
import { CarimboVisto } from "@/components/CarimboVisto";
import { VoltarDoEpisodio } from "@/components/VoltarDoEpisodio";
import { idDoVideo, temResumo } from "@/lib/conteudo";
import { TEMPORADAS, carregarTemporada, faixaDeRating } from "@/lib/dados";
import { linkDaPartida, segundoDaPartida } from "@/lib/tempoNoVideo";
import { paraItemDaBusca, todasAsPartidas } from "@/lib/indice";
import { placar } from "@/lib/placar";
import { imagemDaTemporada } from "@/lib/enderecos";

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
  const regra = ep?.conteudo?.regrasDeOuro[0];
  return {
    title: `Episódio ${e} da temporada ${n}: ${ep?.conteudo?.titulo ?? ""}`,
    description: regra
      ? `Resumo do episódio ${e} da temporada ${n} do SleepReRun. Regra de ouro: ${regra}`.slice(0, 158)
      : `Partidas do episódio ${e} da temporada ${n} do SleepReRun do GM Krikor, com abertura, rating e o minuto no vídeo.`,
    openGraph: { locale: "pt_BR", type: "website", images: [imagemDaTemporada(Number(n))] },
  };
}

/** Regras de ouro: lista editorial com números grandes em mono (01, 02…). */
function RegrasDeOuro({ itens }: { itens: string[] }) {
  return (
    <section aria-labelledby="regras" className="mt-16">
      <h2 id="regras" className="font-display text-3xl uppercase sm:text-4xl">
        Regras de ouro
      </h2>
      <ol className="mt-6 border-t border-borda">
        {itens.map((item, i) => (
          <li key={item} data-revela className="grid grid-cols-[3.5rem_1fr] gap-4 border-b border-borda py-5 sm:grid-cols-[5rem_1fr]">
            <span aria-hidden="true" className="font-mono text-2xl text-destaque sm:text-3xl">
              {String(i + 1).padStart(2, "0")}
            </span>
            <p className="max-w-3xl text-base leading-relaxed sm:text-lg">{item}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}

function ListaDeTopicos({ titulo, itens }: { titulo: string; itens: string[] }) {
  return (
    <section>
      <h2 className="font-display text-2xl uppercase">{titulo}</h2>
      <ul className="mt-4 border-t border-borda">
        {itens.map((item) => (
          <li key={item} className="flex gap-3 border-b border-borda py-3 text-suave">
            <span aria-hidden="true" className="mt-2 h-2 w-2 shrink-0 bg-destaque" />
            <span className="text-foreground/90">{item}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}

/** As três fases como splits lado a lado: Abertura → Meio-jogo → Final. */
function Fases({ fases }: { fases: { abertura: string; meioJogo: string; final: string } }) {
  const lista = [
    { nome: "Abertura", texto: fases.abertura },
    { nome: "Meio-jogo", texto: fases.meioJogo },
    { nome: "Final", texto: fases.final },
  ];
  return (
    <section aria-labelledby="fases" className="mt-16">
      <h2 id="fases" className="font-display text-3xl uppercase sm:text-4xl">
        Fases do jogo
      </h2>
      <ol className="mt-6 grid border-y border-borda md:grid-cols-3">
        {lista.map((f, i) => (
          <li key={f.nome} data-revela className="border-borda py-5 md:border-r md:px-5 md:last:border-r-0 md:first:pl-0 max-md:border-b max-md:last:border-b-0">
            <p className="font-mono text-[11px] tracking-widest text-destaque uppercase">
              Split {i + 1} · {f.nome}
            </p>
            <p className="mt-3 leading-relaxed text-foreground/90">{f.texto}</p>
          </li>
        ))}
      </ol>
    </section>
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

  const hrefAnterior = anterior ? `/temporada/${n}/episodio/${anterior.numero}/` : null;
  const hrefProximo = proximo ? `/temporada/${n}/episodio/${proximo.numero}/` : null;
  const digitos = String(temporada.episodios.length).length;

  return (
    <>
      <AtalhosDeEpisodio anterior={hrefAnterior} proximo={hrefProximo} />
      <VoltarDoEpisodio
        temporada={Number(n)}
        rota={`/temporada/${n}/episodio/${ep.numero}/`}
        hrefDaTemporada={`/temporada/${n}/#episodio-${ep.numero}`}
      />
      <div className="mt-6 flex items-center justify-between gap-4">
        <p className="font-mono text-sm tracking-widest text-destaque uppercase">
          T{n} · Ep {String(ep.numero).padStart(Math.max(3, digitos), "0")}
        </p>
        {idVideo && <CarimboVisto id={idVideo} />}
      </div>
      <h1 className="mt-2 max-w-5xl font-display text-[clamp(2.5rem,6vw,5rem)] leading-[0.92] uppercase">
        {c.titulo}
      </h1>

      <div className="mt-10 grid gap-8 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)] lg:gap-12">
        {idVideo && (
          <VideoDoYoutube
            id={idVideo}
            titulo={c.titulo}
            inicio={inicioDaPrimeira === undefined ? 0 : segundoDaPartida(inicioDaPrimeira)}
          />
        )}
        <div>
          <dl className="font-mono">
            {faixa && <Ficha rotulo="Rating" valor={faixa.replace("–", " → ")} />}
            {ep.partidas[0] && <Ficha rotulo="Data" valor={ep.partidas[0].data} />}
            {pl.total > 0 && <Ficha rotulo="Placar" valor={`${pl.vitorias}V ${pl.empates}E ${pl.derrotas}D`} />}
            <Ficha rotulo="Partidas" valor={String(ep.partidas.length)} />
          </dl>
          <ol className="mt-2 divide-y divide-borda/60" aria-label={ep.partidas.length === 1 ? "A partida" : `As ${ep.partidas.length} partidas`}>
            {partidas.map((item) => (
              <LinhaDaBusca key={item.lp} item={item} semEpisodio />
            ))}
          </ol>
          <a
            href={linkDoVideo}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-4 inline-block font-mono text-xs tracking-widest text-suave uppercase hover:text-destaque"
          >
            Abrir no YouTube ↗
          </a>
        </div>
      </div>

      <RegrasDeOuro itens={c.regrasDeOuro} />
      <div className="mt-16 grid gap-10 lg:grid-cols-2">
        <ListaDeTopicos titulo="Erros comuns do adversário" itens={c.errosDoAdversario} />
        <ListaDeTopicos titulo="Padrões táticos e estratégicos" itens={c.padroes} />
      </div>
      <Fases fases={c.fases} />

      <p className="mt-8 text-sm text-suave">
        Resumo baseado no guia de lucascmrg, usado com permissão. Veja os{" "}
        <Link href="/creditos/" className="underline">
          créditos
        </Link>
        .
      </p>

      <nav className="mt-16 grid border-y border-borda sm:grid-cols-2" aria-label="Episódios">
        {anterior && hrefAnterior ? (
          <Link href={hrefAnterior} className="linha-clicavel group block py-6 transition-colors hover:bg-card-alto sm:border-r sm:border-borda sm:pr-6">
            <span className="font-mono text-xs tracking-widest text-suave uppercase">← Ep {anterior.numero}</span>
            <span className="mt-2 block font-display text-xl uppercase group-hover:text-destaque sm:text-2xl">
              {anterior.conteudo?.titulo}
            </span>
          </Link>
        ) : (
          <span />
        )}
        {proximo && hrefProximo ? (
          <Link href={hrefProximo} className="linha-clicavel group block border-t border-borda py-6 transition-colors hover:bg-card-alto sm:border-t-0 sm:pl-6 sm:text-right">
            <span className="font-mono text-xs tracking-widest text-suave uppercase">Ep {proximo.numero} →</span>
            <span className="mt-2 block font-display text-xl uppercase group-hover:text-destaque sm:text-2xl">
              {proximo.conteudo?.titulo}
            </span>
          </Link>
        ) : (
          <span />
        )}
      </nav>
      <p className="mt-3 hidden text-center font-mono text-[11px] tracking-widest text-suave uppercase sm:block">
        Use as setas ← → do teclado para trocar de episódio
      </p>
    </>
  );
}
