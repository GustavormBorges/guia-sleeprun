"use client";

import { useRef, useState, type KeyboardEvent } from "react";
import { PECAS } from "@/lib/explicarErro";
import type { Cor } from "@/lib/placar";
import { indiceDaCasa } from "@/lib/tabuleiro";
import { de, lado, nomeDaCasa, para, tipo, type Casas } from "@/lib/taticas";
import { TabuleiroSvg } from "./TabuleiroSvg";

const PROMOCOES = ["q", "r", "b", "n"] as const;
const FEMININAS = "rq";
const nomeDaPeca = (p: string) => `${PECAS[tipo(p)]} ${lado(p) === "w" ? "branc" : "pret"}${FEMININAS.includes(tipo(p)) ? "a" : "o"}`;

type Props = { casas: Casas; posicao: string; cor: Cor; legais: string[]; aoJogar: (lance: string) => void };

/** O tabuleiro do Guia para fazer um lance: tocar na peça e depois na casa, ou setas e Enter. Só aceita lance permitido. */
export function TabuleiroParaJogar({ casas, posicao, cor, legais, aoJogar }: Props) {
  const invertido = cor === "pretas";
  /** Do lugar na tela (0 é o canto de cima, à esquerda) para a casa, e de volta: a conta é a mesma. */
  const girar = (i: number) => (invertido ? 63 - i : i);
  const [origem, setOrigem] = useState<number | null>(null);
  const [foco, setFoco] = useState(() => girar(casas.findIndex((p) => p === (invertido ? "k" : "K"))));
  const [promove, setPromove] = useState<string | null>(null);
  const [aviso, setAviso] = useState("");
  const grade = useRef<HTMLDivElement>(null);
  const destinos = new Set(origem === null ? [] : legais.filter((l) => de(l) === origem).map(para));

  function largar() {
    setOrigem(null);
    setPromove(null);
    setAviso("");
  }

  function tocar(i: number) {
    setPromove(null);
    const peca = casas[i];
    if (origem !== null && destinos.has(i)) {
      const lance = nomeDaCasa(origem) + nomeDaCasa(i);
      if (legais.includes(lance)) return aoJogar(lance);
      setPromove(lance);
      return setAviso("Escolha em que peça o peão vira.");
    }
    if (i === origem || !peca || lado(peca) !== (invertido ? "b" : "w")) {
      setOrigem(null);
      return setAviso(origem !== null && i !== origem ? "Essa peça não pode ir para lá." : "");
    }
    if (!legais.some((l) => de(l) === i)) {
      setOrigem(null);
      return setAviso(`Sem lance permitido para: ${nomeDaPeca(peca)} em ${nomeDaCasa(i)}.`);
    }
    setOrigem(i);
    setAviso(`Escolha para onde vai: ${nomeDaPeca(peca)} de ${nomeDaCasa(i)}.`);
  }

  function aoTeclar(e: KeyboardEvent) {
    if (e.key === "Escape") return largar();
    const passo = { ArrowUp: -8, ArrowDown: 8, ArrowLeft: -1, ArrowRight: 1 }[e.key];
    if (passo === undefined) return;
    e.preventDefault();
    const novo = foco + passo;
    if (novo < 0 || novo > 63 || (Math.abs(passo) === 1 && Math.floor(novo / 8) !== Math.floor(foco / 8))) return;
    setFoco(novo);
    grade.current?.querySelectorAll("button")[novo]?.focus();
  }

  return (
    <>
      <div className="relative">
        <TabuleiroSvg posicao={posicao} invertido={invertido} coordenadas destaque={origem === null ? [] : [origem]} className="block w-full" />
        <div ref={grade} role="grid" aria-label={`Tabuleiro, ${cor} embaixo. Use as setas para andar e Enter para escolher.`} onKeyDown={aoTeclar} className="absolute inset-0 grid grid-rows-8">
          {Array.from({ length: 8 }, (_, linha) => (
            <div key={linha} role="row" className="grid grid-cols-8">
              {Array.from({ length: 8 }, (__, coluna) => {
                const lugar = linha * 8 + coluna;
                const i = girar(lugar);
                const pode = destinos.has(i);
                return (
                  <div key={i} role="gridcell" className="contents">
                    <button
                      type="button"
                      tabIndex={lugar === foco ? 0 : -1}
                      aria-label={`${nomeDaCasa(i)}, ${casas[i] ? nomeDaPeca(casas[i]) : "vazia"}${pode ? ", pode ir para cá" : ""}`}
                      aria-pressed={i === origem}
                      onFocus={() => setFoco(lugar)}
                      onClick={() => tocar(i)}
                      className="flex cursor-pointer items-center justify-center hover:transform-none! focus-visible:-outline-offset-3 focus-visible:outline-3 focus-visible:outline-background focus-visible:ring-3 focus-visible:ring-destaque focus-visible:ring-inset"
                    >
                      {pode && <span aria-hidden="true" className={`rounded-full border-2 border-background bg-destaque ${casas[i] ? "size-1/4 self-start" : "size-1/3"}`} />}
                    </button>
                  </div>
                );
              })}
            </div>
          ))}
        </div>
      </div>
      {promove && (
        <div role="group" aria-label="O peão vira" className="mt-2 flex flex-wrap gap-2 max-sm:px-4">
          {PROMOCOES.map((x) => (
            <button key={x} type="button" autoFocus={x === "q"} onClick={() => aoJogar(promove + x)} className="min-h-11 cursor-pointer rounded-sm border border-suave/60 px-4 font-meta text-sm hover:bg-card-alto">
              {PECAS[x]}
            </button>
          ))}
        </div>
      )}
      <p role="status" className="mt-2 min-h-6 font-meta text-sm text-suave max-sm:px-4">
        {aviso}
      </p>
    </>
  );
}

/** As casas de um lance, para o destaque do tabuleiro. */
export const casasDe = (lance: string) => [indiceDaCasa(lance.slice(0, 2)), indiceDaCasa(lance.slice(2, 4))];
