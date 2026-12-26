import { CONCEITOS } from "./conceitos";
import { temResumo } from "./conteudo";
import { TEMPORADAS, carregarTemporada } from "./dados";
import { FAMILIAS } from "./aberturas";
import { FAMILIAS_APRESENTADAS, caminhosDosSistemas } from "./apresentacoes";

export const URL_DO_SITE = "https://gustavormborges.github.io/guia-sleeprun";

/** O endereço que o Google deve guardar: sem os filtros (`?sistema=`, `?c=`) que mostram a mesma página. */
export const canonico = (caminho: string) => ({ canonical: `${URL_DO_SITE}${caminho}` });

/** As páginas do site para o sitemap, como caminhos que terminam em barra (`/temporada/3/`). */
export function caminhosDoSite(): string[] {
  const episodios = TEMPORADAS.flatMap((n) =>
    carregarTemporada(n)
      .episodios.filter((ep) => temResumo(ep.conteudo))
      .map((ep) => `/temporada/${n}/episodio/${ep.numero}/`),
  );
  return [
    "/",
    "/busca/",
    "/aberturas/",
    "/conceitos/",
    "/creditos/",
    "/minhas-partidas/",
    "/revisao/",
    "/temporada/",
    ...TEMPORADAS.map((n) => `/temporada/${n}/`),
    // Família sem apresentação ("Outras aberturas", com uma partida só) fica fora do Google.
    ...FAMILIAS.filter((f) => Object.hasOwn(FAMILIAS_APRESENTADAS, f.slug)).map((f) => `/aberturas/${f.slug}/`),
    ...caminhosDosSistemas(),
    ...CONCEITOS.map((c) => `/conceitos/${c.slug}/`),
    ...episodios,
  ];
}

/** Imagem de compartilhamento de uma abertura (public/og/abertura-SLUG.png). */
export function imagemDaAbertura(slug: string, nome: string) {
  return {
    url: `${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}/og/abertura-${slug}.png`,
    width: 1200,
    height: 630,
    alt: `${nome}: partidas do GM Krikor na SleepReRun`,
  };
}

/** Imagem de compartilhamento de uma temporada (scripts/imagens-das-temporadas.mjs), com o basePath. */
export function imagemDaTemporada(numero: number) {
  return {
    url: `${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}/og/temporada-${numero}.v2.png`,
    width: 1200,
    height: 630,
    alt: `Temporada ${numero} do SleepReRun do GM Krikor`,
  };
}
