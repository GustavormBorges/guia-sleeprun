"use client";

import { useMemo, useState } from "react";
import { familiaDaAbertura } from "@/lib/aberturas";
import type { PartidaDaPessoa } from "@/lib/chessCom";
import { posicoesDosLances } from "@/lib/tabuleiro";
import { Peao } from "./Peao";
import { TabuleiroNavegavel, type Escolha } from "./TabuleiroNavegavel";

const RESULTADO = { vitoria: "Vitória", derrota: "Derrota", empate: "Empate" } as const;
const DATA = new Intl.DateTimeFormat("pt-BR", { day: "numeric", month: "numeric", year: "numeric" });

export const nomeDaPartida = (p: PartidaDaPessoa) => {
  const f = familiaDaAbertura(p.abertura);
  return f.slug === "outras" ? "Abertura não reconhecida" : f.nome;
};

/** Uma partida da pessoa no tabuleiro do Guia, com a cor dela embaixo. */
function PartidaAberta({ partida: p }: { partida: PartidaDaPessoa }) {
  const linha = useMemo(() => ({ nome: `${nomeDaPartida(p)}, você de ${p.cor}`, lances: p.lances, movimentos: p.movimentos, posicoes: posicoesDosLances(p.lances, p.movimentos) }), [p]);
  const [escolha] = useState<Escolha>(() => ({ id: p.link, passo: 0 }));
  return (
    <div className="max-w-md max-sm:-mx-4 sm:border sm:border-borda">
      <TabuleiroNavegavel linha={linha} escolha={escolha} pretas={p.cor === "pretas"} numaLinha />
    </div>
  );
}

/** As partidas da análise, da mais nova para a mais velha. Uma aberta por vez. */
export function PartidasAnalisadas({ partidas }: { partidas: PartidaDaPessoa[] }) {
  const [aberta, setAberta] = useState<string | null>(null);
  return (
    <ul className="mt-3 divide-y divide-borda border-y border-borda">
      {partidas.map((p, i) => {
        const estaAberta = aberta === p.link;
        const painel = `partida-${i}`;
        return (
          <li key={p.link}>
            <button
              type="button"
              onClick={() => setAberta(estaAberta ? null : p.link)}
              aria-expanded={estaAberta}
              aria-controls={painel}
              className="linha-clicavel flex min-h-11 w-full cursor-pointer items-center justify-between gap-x-4 py-2.5 text-left hover:text-destaque focus-visible:-outline-offset-2"
            >
              <span className="min-w-0">
                <span className="block">{nomeDaPartida(p)}</span>
                <span className="block font-meta text-[13px] text-suave">
                  Você de {p.cor} · {RESULTADO[p.resultado]}
                  {p.como && ` (${p.como})`} · {DATA.format(p.fim * 1000)}
                </span>
              </span>
              <Peao aberto={estaAberta} />
            </button>
            <div id={painel} hidden={!estaAberta} className="pb-6">
              {estaAberta && (
                <>
                  {p.lances.length > 0 ? <PartidaAberta partida={p} /> : <p className="text-suave">O Chess.com não mandou os lances desta partida.</p>}
                  <a href={p.link} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center font-meta text-sm text-suave underline decoration-suave/40 underline-offset-4 hover:text-foreground">
                    Ver no Chess.com
                  </a>
                </>
              )}
            </div>
          </li>
        );
      })}
    </ul>
  );
}
