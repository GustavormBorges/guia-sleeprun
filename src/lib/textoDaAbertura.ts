import { FAMILIAS_APRESENTADAS, type Apresentacao } from "./apresentacoes";
import { FAIXAS } from "./conceitos";
import { URL_DO_SITE } from "./enderecos";
import type { PartidaNoGuia } from "./indice";
import { plural, type Cor } from "./placar";
import { resumoDaAbertura } from "./resumoDaAbertura";

export type TextoDaAbertura = {
  /** Título para a busca, sem o nome do site. */
  titulo: string;
  descricao: string;
  /** Nome no meio de frase, com artigo: "a Siciliana Alapin (2.c3)". */
  comArtigo: string;
  /** O que é a abertura. */
  sobre: string;
  /** Quantas partidas, de que lado e em que rating. */
  numeros: string;
  /** Partidas por faixa de rating do Krikor, sem as faixas vazias. */
  faixas: Array<{ nome: string; partidas: number }>;
};

/** Com menos do que isto, o título não promete aquele lado. */
const MINIMO_DO_LADO = 3;
const OUTRA_COR = { brancas: "pretas", pretas: "brancas" } as const satisfies Record<Cor, Cor>;
const maiuscula = (t: string) => t.charAt(0).toUpperCase() + t.slice(1);

/** Título, descrição e texto inicial de uma abertura ou sistema: a apresentação dela e os números das partidas dadas. */
export function textoDaAbertura({ artigo, nome, lado, sobre }: Apresentacao, partidas: PartidaNoGuia[]): TextoDaAbertura {
  const r = resumoDaAbertura(partidas);
  const de = (cor: Cor) => partidas.filter((p) => p.cor === cor).length;
  const comArtigo = `${artigo} ${nome}`;
  const total = plural(r.partidas, "partida", "partidas");
  const minuto = plural(partidas.filter((p) => p.situacao === "minuto").length, "partida abre", "partidas abrem");
  const [min, max] = r.rating.split("–");
  const ratings = max ? `do rating ${min} ao ${max}` : `no rating ${min}`;

  let titulo = `${maiuscula(nome)}: como jogar, em ${total}`;
  let lados = `${de("brancas")} de brancas e ${de("pretas")} de pretas`;
  if (lado) {
    const aFavor = de(lado);
    const contra = de(OUTRA_COR[lado]);
    if (aFavor < MINIMO_DO_LADO) titulo = `Como jogar contra ${comArtigo}`;
    else if (contra < MINIMO_DO_LADO) titulo = `Como jogar ${comArtigo}`;
    else titulo = `${maiuscula(nome)}: como jogar e jogar contra`;
    const partes = [aFavor > 0 && `${aFavor} jogando de ${lado}`, contra > 0 && `${contra} jogando contra, de ${OUTRA_COR[lado]}`];
    lados = partes.filter(Boolean).join(" e ");
  }
  return {
    titulo,
    descricao: `${total} do GM Krikor com ${comArtigo}, ${ratings}: ${lados}. Com link para o minuto da partida no vídeo. Guia gratuito e não oficial.`,
    comArtigo,
    sobre,
    numeros: `O Guia tem ${total} do GM Krikor com ${comArtigo}, ${ratings}: ${lados}. ${maiuscula(minuto)} no vídeo direto no minuto certo.`,
    faixas: FAIXAS.map((f, i) => ({
      nome: f.nome,
      partidas: partidas.filter((p) => p.ratingKrikor !== null && p.ratingKrikor >= f.min && p.ratingKrikor < (FAIXAS[i + 1]?.min ?? Infinity)).length,
    })).filter((f) => f.partidas > 0),
  };
}

export const textoDaFamilia = (familia: string, partidas: PartidaNoGuia[]) =>
  Object.hasOwn(FAMILIAS_APRESENTADAS, familia) ? textoDaAbertura(FAMILIAS_APRESENTADAS[familia], partidas) : undefined;

/** Dados estruturados de uma página de abertura: o caminho até ela e a lista de partidas que ela traz. */
export function dadosEstruturados(t: TextoDaAbertura, partidas: number, trilha: Array<[nome: string, caminho: string]>) {
  const url = `${URL_DO_SITE}${trilha.at(-1)?.[1]}`;
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "CollectionPage",
        "@id": url,
        url,
        name: t.titulo,
        description: t.descricao,
        inLanguage: "pt-BR",
        isAccessibleForFree: true,
        isPartOf: { "@type": "WebSite", name: "Guia SleepReRun (não oficial)", url: `${URL_DO_SITE}/` },
        mainEntity: { "@type": "ItemList", name: `Partidas com ${t.comArtigo}`, numberOfItems: partidas },
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: trilha.map(([name, caminho], i) => ({ "@type": "ListItem", position: i + 1, name, item: `${URL_DO_SITE}${caminho}` })),
      },
    ],
  };
}
