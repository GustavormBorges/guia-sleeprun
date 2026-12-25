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
      href: `/aberturas/${familia}/${sistema ? `?sistema=${sistema}` : ""}`,
      partidas,
      posicao: linha?.posicoes.at(-1) ?? "",
    };
  });
}

/** Números da apresentação: total de partidas e quantas têm o começo achado no vídeo. */
export function numerosDaSerie(): { partidas: number; comMinuto: number } {
  const partidas = todasAsPartidas();
  return { partidas: partidas.length, comMinuto: partidas.filter((p) => p.inicio !== undefined).length };
}
