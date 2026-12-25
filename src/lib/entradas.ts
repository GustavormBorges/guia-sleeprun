import type { SituacaoNoVideo } from "./dados";
import { estatisticasPorFamilia, todasAsPartidas } from "./indice";
import { linhasDaFamilia } from "./linhasDeAbertura";

/** Uma porta de entrada da home: abertura, página dela e quantas partidas a página mostra. */
export type Entrada = { nome: string; detalhe?: string; href: string; partidas: number; posicao: string };

const ESCOLHIDAS: Array<{ nome: string; familia: string; sistema?: string; detalhe?: string }> = [
  { nome: "Siciliana", familia: "siciliana" },
  { nome: "Escocesa", familia: "escocesa" },
  { nome: "Caro-Kann", familia: "caro-kann" },
  { nome: "Francesa", familia: "francesa" },
  { nome: "Londres", familia: "londres" },
  { nome: "Alapin", familia: "siciliana", sistema: "alapin", detalhe: "Sistema da Siciliana" },
];

/** As 6 aberturas da faixa "Comece por uma abertura", contadas como nas páginas de destino (só no build). */
export function montarEntradas(): Entrada[] {
  const familias = estatisticasPorFamilia(todasAsPartidas());
  return ESCOLHIDAS.map(({ nome, familia, sistema, detalhe }) => {
    const e = familias.find((f) => f.familia.slug === familia);
    const partidas = sistema ? e?.grupos.find((g) => g.id === sistema)?.partidas : e?.partidas.length;
    if (!partidas) throw new Error(`Entrada da home sem partidas: ${nome}`);
    const linhas = linhasDaFamilia(familia);
    // As linhas da Siciliana começam pela Alapin: a família mostra outra, para os tabuleiros não se repetirem.
    const linha = sistema
      ? linhas.find((l) => l.nome.startsWith(nome))
      : (linhas.find((l) => !l.nome.startsWith("Alapin")) ?? linhas[0]);
    return {
      nome,
      detalhe,
      href: `/aberturas/${familia}/${sistema ? `?sistema=${sistema}` : ""}#partidas`,
      partidas,
      posicao: linha?.posicoes.at(-1) ?? "",
    };
  });
}

const COM_VIDEO_UTIL = new Set<SituacaoNoVideo | undefined>(["minuto", "video-proprio", "em-andamento"]);

/** Números da apresentação: total de partidas, quantas um vídeo mostra e quantas têm o minuto. */
export function numerosDaSerie(): { partidas: number; comVideo: number; comMinuto: number } {
  const partidas = todasAsPartidas();
  return {
    partidas: partidas.length,
    comVideo: partidas.filter((p) => COM_VIDEO_UTIL.has(p.situacao)).length,
    comMinuto: partidas.filter((p) => p.situacao === "minuto").length,
  };
}
