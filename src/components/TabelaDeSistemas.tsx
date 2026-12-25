"use client";

import { Fragment, useState } from "react";
import type { GrupoDeVariacoes, Variacao } from "@/lib/indice";
import { CelulaDoPlacar, NomeClicavel, estiloDaLinha } from "./CelulasDaTabela";
import { Peao } from "./Peao";

type Props = {
  grupos: GrupoDeVariacoes[];
  sistema?: string;
  variacao?: string;
  /** Quantas partidas de cada variação a pessoa já viu. */
  vistas?: ReadonlyMap<string, number>;
  aoEscolherSistema?: (id: string) => void;
  aoEscolherVariacao?: (id: string) => void;
};

/** Sistemas da família com o total e a cor do Krikor; o peão abre as variações de cada um. */
export function TabelaDeSistemas({ grupos, sistema = "", variacao = "", vistas, aoEscolherSistema, aoEscolherVariacao }: Props) {
  // Quem chega por um link de variação já encontra o sistema dela aberto.
  const [abertos, setAbertos] = useState(
    () => new Set(grupos.filter((g) => g.variacoes.some((v) => v.id === variacao)).map((g) => g.id)),
  );

  function alternar(id: string) {
    const novo = new Set(abertos);
    if (!novo.delete(id)) novo.add(id);
    setAbertos(novo);
  }

  const linhaDaVariacao = (v: Variacao) => (
    <tr key={v.id} className={`${estiloDaLinha(Boolean(aoEscolherVariacao), v.id === variacao)} text-suave`}>
      <td className="py-2 pr-3 pl-9">
        <NomeClicavel
          nome={v.nome}
          ativo={v.id === variacao}
          aoClicar={aoEscolherVariacao && (() => aoEscolherVariacao(v.id === variacao ? "" : v.id))}
        />
        <CoresNoCelular linha={v} />
      </td>
      <Numeros linha={v} />
    </tr>
  );
  const subtitulo = (texto: string) => (
    <tr className="border-t border-borda">
      <th colSpan={5} scope="colgroup" className="py-2 pl-9 text-left font-mono text-xs font-normal text-suave">
        {texto}
      </th>
    </tr>
  );

  return (
    <div className="mt-3 overflow-x-auto">
      <table className="w-full text-left text-sm">
        <thead className="font-mono text-[11px] tracking-widest text-suave uppercase">
          <tr>
            <th className="py-2 pr-3 font-normal">Sistema</th>
            <th className="py-2 pr-3 font-normal">Partidas</th>
            <th className="hidden py-2 pr-3 font-normal sm:table-cell" title="Partidas com o Krikor de brancas">
              Brancas
            </th>
            <th className="hidden py-2 pr-3 font-normal sm:table-cell" title="Partidas com o Krikor de pretas">
              Pretas
            </th>
            <th className="py-2 font-normal">V · E · D</th>
          </tr>
        </thead>
        {grupos.map((g) => {
          const outras = g.id === "outras";
          const aberto = abertos.has(g.id);
          const filtra = outras ? undefined : aoEscolherSistema;
          return (
            <Fragment key={g.id}>
              <tbody>
                <tr className={estiloDaLinha(Boolean(filtra), g.id === sistema)}>
                  <td className="py-2 pr-3">
                    <span className="flex items-baseline gap-2">
                      <button
                        type="button"
                        onClick={() => alternar(g.id)}
                        aria-expanded={aberto}
                        aria-controls={`variacoes-${g.id}`}
                        aria-label={`Variações de ${g.nome}`}
                        className="relative z-10 -my-1 inline-flex shrink-0 items-center justify-center self-start px-1.5 py-1 text-suave hover:text-destaque max-sm:-my-2.5 max-sm:-ml-3 max-sm:size-11"
                      >
                        <Peao emPe={aberto} />
                      </button>
                      <span>
                        <NomeClicavel
                          nome={g.nome}
                          ativo={g.id === sistema}
                          aoClicar={filtra && (() => filtra(g.id === sistema ? "" : g.id))}
                        />
                        <CoresNoCelular linha={g} />
                        <Vistas n={g.variacoes.reduce((s, v) => s + (vistas?.get(v.id) ?? 0), 0)} de={g.partidas} />
                        {outras && (
                          <span className="block text-xs text-suave">
                            O nome da partida é genérico demais para classificar, ou a linha apareceu poucas vezes.
                          </span>
                        )}
                      </span>
                    </span>
                  </td>
                  <Numeros linha={g} />
                </tr>
              </tbody>
              <tbody id={`variacoes-${g.id}`} hidden={!aberto}>
                {outras ? (
                  <>
                    {g.variacoes.some((v) => v.generica) && subtitulo("Nomes genéricos")}
                    {g.variacoes.filter((v) => v.generica).map(linhaDaVariacao)}
                    {g.variacoes.some((v) => !v.generica) && subtitulo("Linhas raras")}
                    {g.variacoes.filter((v) => !v.generica).map(linhaDaVariacao)}
                  </>
                ) : (
                  g.variacoes.map(linhaDaVariacao)
                )}
              </tbody>
            </Fragment>
          );
        })}
      </table>
    </div>
  );
}

/** Só aparece para quem já começou este sistema. */
function Vistas({ n, de }: { n: number; de: number }) {
  if (n === 0) return null;
  return (
    <span className="block font-mono text-xs text-destaque">
      {n} de {de} vistas
    </span>
  );
}

/** Em tela pequena as colunas de cor não cabem: vão para baixo do nome. */
function CoresNoCelular({ linha }: { linha: Pick<GrupoDeVariacoes, "brancas" | "pretas"> }) {
  return (
    <span className="block font-mono text-xs text-suave sm:hidden">
      {linha.brancas} de brancas · {linha.pretas} de pretas
    </span>
  );
}

function Numeros({ linha }: { linha: Pick<GrupoDeVariacoes, "partidas" | "brancas" | "pretas" | "placar"> }) {
  return (
    <>
      <td className="py-2 pr-3 font-mono">{linha.partidas}</td>
      <td className="hidden py-2 pr-3 font-mono sm:table-cell">{linha.brancas}</td>
      <td className="hidden py-2 pr-3 font-mono sm:table-cell">{linha.pretas}</td>
      <CelulaDoPlacar placar={linha.placar} />
    </>
  );
}
