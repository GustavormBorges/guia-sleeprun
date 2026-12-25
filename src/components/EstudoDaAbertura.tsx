"use client";

import { Suspense, useCallback, useRef, useState } from "react";
import type { Formacao } from "@/lib/formacoes";
import { CapitulosDaAbertura } from "./CapitulosDaAbertura";
import { FaixaDoTabuleiro } from "./FaixaDoTabuleiro";
import { TabuleiroDeAbertura, type Escolha } from "./TabuleiroDeAbertura";
import { TituloDasPartidas, VariacoesDaFamilia, type PropsDaFamilia } from "./VariacoesDaFamilia";

/** Leva à lista de episódios e deixa o foco no título dela. */
function verPartidas() {
  const titulo = document.getElementById("partidas");
  titulo?.scrollIntoView({ block: "start" });
  titulo?.focus({ preventScroll: true });
}

/** O tabuleiro e os capítulos da abertura: escolher um capítulo troca a formação do tabuleiro. */
export function EstudoDaAbertura({ formacoes, ...familia }: { formacoes: Formacao[] } & Omit<PropsDaFamilia, "aoMudarCapitulo">) {
  const inicial = formacoes[0].id;
  // Um objeto novo por escolha: o capítulo volta a mandar mesmo depois de uma troca manual.
  const [escolha, setEscolha] = useState<Escolha>({ id: inicial });
  const [capitulo, setCapitulo] = useState("");
  const tabuleiro = useRef<HTMLDivElement>(null);
  const lista = useRef<HTMLDivElement>(null);

  const aoMudarCapitulo = useCallback(
    (id: string) => {
      setCapitulo(id);
      setEscolha((atual) => (!id && atual.id === inicial ? atual : { id: id || inicial, limpa: !id }));
    },
    [inicial],
  );

  const formacao = formacoes.find((f) => f.id === escolha.id) ?? formacoes[0];
  return (
    // O tabuleiro é a âncora: no computador fica parado ao lado enquanto capítulos e episódios rolam.
    <div className="mt-5 grid gap-6 lg:mt-8 lg:grid-cols-[minmax(0,26rem)_minmax(0,1fr)] lg:gap-12">
      <div ref={tabuleiro} className="min-w-0 lg:sticky lg:top-24 lg:self-start">
        <TabuleiroDeAbertura
          formacoes={formacoes}
          escolha={escolha}
          capitulo={capitulo}
          aoTrocar={(id) => setEscolha({ id })}
          aoVerPartidas={verPartidas}
        />
      </div>
      <div ref={lista} className="min-w-0">
        <Suspense
          fallback={
            <>
              <CapitulosDaAbertura grupos={familia.grupos} variacoes={familia.variacoes} />
              <TituloDasPartidas />
            </>
          }
        >
          <VariacoesDaFamilia {...familia} aoMudarCapitulo={aoMudarCapitulo} />
        </Suspense>
      </div>
      {capitulo && <FaixaDoTabuleiro formacao={formacao} tabuleiro={tabuleiro} lista={lista} aoVerPartidas={verPartidas} />}
    </div>
  );
}
