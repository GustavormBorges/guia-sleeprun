import { CONCEITOS } from "./conceitos";
import { temResumo } from "./conteudo";
import { TEMPORADAS, carregarTemporada } from "./dados";
import { FAMILIAS } from "./aberturas";

export const URL_DO_SITE = "https://gustavormborges.github.io/guia-sleeprun";

/** Todas as páginas do site, como caminhos que terminam em barra (`/temporada/3/`). */
export function caminhosDoSite(): string[] {
  const episodios = TEMPORADAS.flatMap((n) =>
    carregarTemporada(n)
      .episodios.filter((ep) => temResumo(ep.conteudo))
      .map((ep) => `/temporada/${n}/episodio/${ep.numero}/`),
  );
  return [
    "/",
    "/busca/",
    "/falas/",
    "/aberturas/",
    "/conceitos/",
    "/creditos/",
    "/temporada/",
    ...TEMPORADAS.map((n) => `/temporada/${n}/`),
    ...FAMILIAS.map((f) => `/aberturas/${f.slug}/`),
    ...CONCEITOS.map((c) => `/conceitos/${c.slug}/`),
    ...episodios,
  ];
}
