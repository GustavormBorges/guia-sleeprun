"use client";

import { useMemo } from "react";
import type { Formacao } from "@/lib/formacoes";
import { posicoesDosLances } from "@/lib/tabuleiro";
import { TabuleiroNavegavel, type Escolha } from "./TabuleiroNavegavel";

export type { Escolha };

type Props = {
  formacoes: Formacao[];
  /** A formação no tabuleiro; um objeto novo a cada escolha, mesmo que repita o id. */
  escolha: Escolha;
  /** Formação do capítulo escolhido na lista; vazio sem capítulo. */
  capitulo: string;
  aoTrocar: (id: string) => void;
  aoVerPartidas: () => void;
};

/**
 * Tabuleiro de uma família de abertura: segue o capítulo escolhido (ou a linha do seletor), ande lance a lance (botões ou setas
 * do teclado), gire com F. Começa na posição final da linha, que é a que mostra o "jeitão" da abertura.
 */
export function TabuleiroDeAbertura({ formacoes, escolha, capitulo, aoTrocar, aoVerPartidas }: Props) {
  const formacao = formacoes.find((f) => f.id === escolha.id) ?? formacoes[0];
  const linha = useMemo(() => ({ ...formacao, posicoes: posicoesDosLances(formacao.lances, formacao.movimentos) }), [formacao]);
  // As variações só entram no seletor quando escolhidas: a Siciliana tem mais de cem.
  const opcoes = [
    ["Capítulos", formacoes.filter((f) => f.tipo === "capitulo")],
    ["Variação escolhida", formacoes.filter((f) => f.tipo === "variacao" && (f === formacao || f.id === capitulo))],
    ["Linhas clássicas", formacoes.filter((f) => f.tipo === "classica")],
  ] as const;

  return (
    // Um painel só: seletor, tabuleiro, botões e lances. No celular vai de borda a borda; em tela baixa encolhe para os lances caberem.
    <section aria-labelledby="titulo-tabuleiro" className="border-borda max-sm:-mx-4 sm:max-lg:max-w-md sm:border lg:max-w-[max(18rem,calc(100dvh-22.5rem))]">
      <h2 id="titulo-tabuleiro" className="sr-only">
        Tabuleiro
      </h2>
      {/* O seletor fica em cima e serve de título: diz qual formação está no tabuleiro. */}
      <div className="flex items-center gap-3 px-4 sm:px-3">
        <label htmlFor="linha-no-tabuleiro" className="sr-only">
          Linha no tabuleiro
        </label>
        <select id="linha-no-tabuleiro" value={formacao.id} onChange={(e) => aoTrocar(e.target.value)} className="min-h-12 min-w-0 flex-1 cursor-pointer truncate bg-background text-base">
          {opcoes.map(
            ([grupo, lista]) =>
              lista.length > 0 && (
                <optgroup key={grupo} label={grupo}>
                  {lista.map((f) => (
                    <option key={f.id} value={f.id}>
                      {f.curto}
                    </option>
                  ))}
                </optgroup>
              ),
          )}
        </select>
        {capitulo && (
          <button type="button" onClick={aoVerPartidas} className="min-h-11 shrink-0 cursor-pointer font-meta text-sm text-suave underline decoration-suave/40 underline-offset-4 hover:text-foreground">
            Ver partidas ↓
          </button>
        )}
        <p className="sr-only" aria-live="polite">
          No tabuleiro: {formacao.nome}
        </p>
      </div>
      <TabuleiroNavegavel linha={linha} escolha={escolha} pretas={formacao.pretas} />
    </section>
  );
}
