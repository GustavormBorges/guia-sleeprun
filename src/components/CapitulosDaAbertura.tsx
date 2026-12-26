"use client";

import { Peao } from "./Peao";
import { useState } from "react";
import type { GrupoDeVariacoes, Variacao } from "@/lib/indice";
import { lancesEmPortugues } from "@/lib/traduzirAbertura";
import { Trilho } from "./BarraDeProgresso";

/** Quantos capítulos antes de a lista de episódios começar. */
const A_VISTA = 8;

type Contagem = { vistas: number; total: number };

type Props = {
  /** Os sistemas da abertura; vazio se ela não tem, e aí cada variação é um capítulo. */
  grupos: GrupoDeVariacoes[];
  variacoes: Variacao[];
  sistema?: string;
  variacao?: string;
  /** Vistas e marcáveis de cada variação, pelo id. */
  progresso?: ReadonlyMap<string, Contagem>;
  aoEscolherSistema?: (id: string) => void;
  aoEscolherVariacao?: (id: string) => void;
};

/** Nome que filtra a lista. O ::after cobre a linha inteira: clicar em qualquer ponto dela aciona o botão. */
function Nome({ nome, ativo, aoClicar }: { nome: string; ativo: boolean; aoClicar?: () => void }) {
  if (!aoClicar) return <>{lancesEmPortugues(nome)}</>;
  return (
    <button
      type="button"
      onClick={aoClicar}
      aria-pressed={ativo}
      className="cursor-pointer text-left after:absolute after:inset-0 group-hover:text-destaque"
    >
      {lancesEmPortugues(nome)}
    </button>
  );
}

/** A abertura como curso: um capítulo numerado por sistema, com partidas e progresso. Escolher filtra a lista. */
export function CapitulosDaAbertura({ grupos, variacoes, sistema = "", variacao = "", progresso, aoEscolherSistema, aoEscolherVariacao }: Props) {
  const porSistema = grupos.length > 0;
  // Quem chega por um link de variação já encontra o capítulo dela aberto.
  const [aberto, setAberto] = useState(() => grupos.find((g) => g.variacoes.some((v) => v.id === variacao))?.id ?? "");
  const capitulos = porSistema ? grupos : variacoes.map((v) => ({ ...v, variacoes: [v] }));
  const escolhido = capitulos.findIndex((c) => c.id === sistema || c.variacoes.some((v) => v.id === variacao));
  const [todos, setTodos] = useState(() => escolhido >= A_VISTA);
  const visiveis = todos ? capitulos : capitulos.slice(0, A_VISTA);

  const somar = (lista: Variacao[]) =>
    lista.reduce(
      (s, v) => ({ vistas: s.vistas + (progresso?.get(v.id)?.vistas ?? 0), total: s.total + (progresso?.get(v.id)?.total ?? 0) }),
      { vistas: 0, total: 0 },
    );

  return (
    <section aria-labelledby="titulo-capitulos">
      <h2 id="titulo-capitulos" className="font-display text-2xl">
        Capítulos
      </h2>
      <ol className="mt-3 border-t border-borda">
        {visiveis.map((c, i) => {
          const ativo = porSistema ? c.id === sistema : c.id === variacao;
          const escolher = porSistema ? aoEscolherSistema : aoEscolherVariacao;
          const { vistas, total } = somar(c.variacoes);
          const pct = total === 0 ? 0 : (vistas / total) * 100;
          const abre = porSistema && c.variacoes.length > 1;
          return (
            <li key={c.id} className="border-b border-borda">
              <div
                className={`group relative grid min-h-13 grid-cols-[2.5ch_1fr_auto_2.75rem] items-center gap-x-3 py-1 transition-colors hover:bg-card ${ativo ? "bg-card shadow-[inset_2px_0_0_var(--destaque)]" : ""}`}
              >
                <span className={`pl-2 font-mono text-sm ${ativo ? "text-destaque" : "text-suave"}`}>{i + 1}</span>
                <span className="min-w-0 leading-snug">
                  <Nome nome={c.nome} ativo={ativo} aoClicar={escolher && (() => escolher(ativo ? "" : c.id))} />
                </span>
                <span className="w-20 text-right font-meta text-xs text-suave">
                  {vistas > 0 ? `${vistas} de ${total}` : `${c.partidas} ${c.partidas === 1 ? "partida" : "partidas"}`}
                  <span className="mt-1.5 flex items-center gap-2">
                    <Trilho pct={pct} className="h-0.5 flex-1" />
                    <span className="sr-only">
                      {vistas} de {total} vistas
                    </span>
                    <span aria-hidden="true" className={vistas > 0 ? "font-semibold text-destaque" : "text-suave/80"}>
                      {Math.floor(pct)}%
                    </span>
                  </span>
                </span>
                {abre && (
                  <button
                    type="button"
                    onClick={() => setAberto(aberto === c.id ? "" : c.id)}
                    aria-expanded={aberto === c.id}
                    aria-controls={`variacoes-${c.id}`}
                    aria-label={`Variações de ${c.nome}`}
                    title="Ver as variações"
                    className="relative z-10 inline-flex size-11 cursor-pointer items-center justify-center text-suave hover:text-destaque"
                  >
                    <Peao aberto={aberto === c.id} />
                  </button>
                )}
              </div>
              {abre && (
                <ul id={`variacoes-${c.id}`} hidden={aberto !== c.id} className="border-t border-borda/60 pb-2 pl-[calc(2ch+0.75rem)] text-sm">
                  {c.variacoes.map((v) => (
                    <li
                      key={v.id}
                      className={`group relative flex min-h-11 items-center justify-between gap-4 py-1 pr-14 hover:bg-card ${v.id === variacao ? "bg-card text-destaque" : "text-suave"}`}
                    >
                      <Nome nome={v.nome} ativo={v.id === variacao} aoClicar={aoEscolherVariacao && (() => aoEscolherVariacao(v.id === variacao ? "" : v.id))} />
                      <span className="font-meta text-xs">{v.partidas}</span>
                    </li>
                  ))}
                </ul>
              )}
            </li>
          );
        })}
      </ol>
      {capitulos.length > visiveis.length && (
        <button
          type="button"
          onClick={() => setTodos(true)}
          className="linha-clicavel min-h-11 w-full cursor-pointer text-left font-meta text-sm text-suave underline decoration-suave/40 underline-offset-4 hover:text-foreground"
        >
          Mostrar os outros {capitulos.length - visiveis.length} capítulos
        </button>
      )}
    </section>
  );
}
