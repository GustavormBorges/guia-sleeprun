"use client";

import { useEffect, useState, type RefObject } from "react";
import type { Formacao } from "@/lib/formacoes";
import { casasDoLance, posicoesDosLances, rotuloDoLance } from "@/lib/tabuleiro";
import { Esmaecer } from "./Esmaecer";
import { TabuleiroSvg } from "./TabuleiroSvg";

type Props = {
  formacao: Formacao;
  /** O tabuleiro grande: com ele à vista a faixa não aparece. */
  tabuleiro: RefObject<HTMLElement | null>;
  lista: RefObject<HTMLElement | null>;
  aoVerPartidas: () => void;
};

/**
 * No celular o tabuleiro fica acima dos capítulos. Esta faixa no pé da tela mostra a formação do
 * capítulo tocado, só enquanto a pessoa lê os capítulos; nos episódios ela sai da frente.
 */
export function FaixaDoTabuleiro({ formacao, tabuleiro, lista, aoVerPartidas }: Props) {
  const [aVista, setAVista] = useState({ tabuleiro: true, capitulos: false });
  useEffect(() => {
    const capitulos = lista.current?.querySelector("[aria-labelledby=titulo-capitulos]");
    if (!tabuleiro.current || !capitulos) return;
    const observador = new IntersectionObserver((mudancas) => {
      for (const m of mudancas) {
        const qual = m.target === capitulos ? "capitulos" : "tabuleiro";
        // A margem de cima desconta o cabeçalho e o título da lista. Uma beirada do tabuleiro não mostra a posição: conta a partir da metade.
        setAVista((v) => ({ ...v, [qual]: qual === "capitulos" ? m.isIntersecting : m.intersectionRatio >= 0.5 }));
      }
    }, { threshold: [0, 0.5], rootMargin: "-160px 0px 0px 0px" });
    observador.observe(tabuleiro.current);
    observador.observe(capitulos);
    return () => observador.disconnect();
  }, [tabuleiro, lista]);

  if (aVista.tabuleiro || !aVista.capitulos) return null;
  const total = formacao.lances.length;
  return (
    <div
      data-faixa-do-tabuleiro
      className="fixed inset-x-0 bottom-0 z-20 border-t-4 border-double border-borda bg-background px-4 pt-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] lg:hidden"
    >
      <Esmaecer sinal={formacao.id} className="mx-auto flex max-w-6xl items-center gap-4">
        <TabuleiroSvg
          posicao={posicoesDosLances(formacao.lances, formacao.movimentos)[total]}
          destaque={casasDoLance(formacao, total)}
          invertido={formacao.pretas}
          className="size-28 shrink-0"
        />
        <div className="min-w-0">
          <p className="line-clamp-2 leading-snug">{formacao.curto}</p>
          <p className="font-mono text-xs text-suave">{rotuloDoLance(formacao, total)}</p>
          <button type="button" onClick={aoVerPartidas} className="min-h-11 cursor-pointer font-mono text-sm text-destaque underline underline-offset-4">
            Ver partidas ↓
          </button>
        </div>
      </Esmaecer>
    </div>
  );
}
