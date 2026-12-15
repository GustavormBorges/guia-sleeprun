"use client";

import { useSearchParams } from "next/navigation";
import { useRef, useState, type Ref } from "react";
import type { ItemDaBusca, Variacao } from "@/lib/indice";
import { BuscaGeral } from "./BuscaGeral";

const MAIS_FREQUENTES = 12;

type Familia = { slug: string; nome: string };

/** Tabela de variações; cada nome filtra a lista de partidas logo abaixo. */
export function TabelaDeVariacoes({
  variacoes,
  ativa = "",
  aoEscolher,
}: {
  variacoes: Variacao[];
  ativa?: string;
  aoEscolher?: (id: string) => void;
}) {
  // Abre já expandida se a variação do endereço estiver fora das 12 primeiras.
  const [mostrarTodas, setMostrarTodas] = useState(
    () => variacoes.findIndex((v) => v.id === ativa) >= MAIS_FREQUENTES,
  );
  const visiveis = mostrarTodas ? variacoes : variacoes.slice(0, MAIS_FREQUENTES);
  return (
    <>
      <div className="mt-3 overflow-x-auto">
        <table className="w-full min-w-[28rem] text-left text-sm">
          <thead className="font-mono text-[11px] tracking-widest text-suave uppercase">
            <tr>
              <th className="py-2 pr-3 font-normal">Abertura</th>
              <th className="py-2 pr-3 font-normal">Partidas</th>
              <th className="py-2 font-normal">V · E · D</th>
            </tr>
          </thead>
          <tbody>
            {visiveis.map((v) => (
              <tr
                key={v.id}
                className={`border-t border-borda ${aoEscolher ? "group relative cursor-pointer hover:bg-destaque/5" : ""} ${v.id === ativa ? "bg-destaque/10 hover:bg-destaque/10" : ""}`}
              >
                <td className="py-2 pr-3">
                  {aoEscolher ? (
                    // O ::after cobre a linha inteira: clicar em qualquer ponto dela aciona o botão.
                    <button
                      type="button"
                      onClick={() => aoEscolher(v.id === ativa ? "" : v.id)}
                      aria-pressed={v.id === ativa}
                      className="cursor-pointer text-left underline decoration-suave decoration-dotted underline-offset-4 after:absolute after:inset-0 group-hover:text-destaque group-hover:decoration-destaque group-hover:decoration-solid focus-visible:text-destaque focus-visible:decoration-destaque focus-visible:decoration-solid"
                    >
                      {v.nome}
                      <span aria-hidden="true" className="ml-1.5 inline-block text-suave group-hover:text-destaque">
                        ›
                      </span>
                    </button>
                  ) : (
                    v.nome
                  )}
                </td>
                <td className="py-2 pr-3 font-mono">{v.partidas}</td>
                <td className="py-2 font-mono whitespace-nowrap">
                  {v.placar.total === 0 ? (
                    "–"
                  ) : (
                    <>
                      <span className="text-vitoria">{v.placar.vitorias}</span> ·{" "}
                      <span className="text-empate">{v.placar.empates}</span> ·{" "}
                      <span className="text-derrota">{v.placar.derrotas}</span>
                    </>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {variacoes.length > MAIS_FREQUENTES && (
        <button
          type="button"
          onClick={() => setMostrarTodas((m) => !m)}
          aria-expanded={mostrarTodas}
          className="mt-3 w-full rounded-sm border border-borda py-3 font-mono text-sm hover:border-destaque"
        >
          {mostrarTodas
            ? `Mostrar só as ${MAIS_FREQUENTES} mais frequentes`
            : `Ver todas as variações (${variacoes.length})`}
        </button>
      )}
    </>
  );
}

/** Título da lista; fica também no HTML gerado, antes de o filtro carregar. */
export function TituloDasPartidas({ ref }: { ref?: Ref<HTMLHeadingElement> }) {
  return (
    <h2 ref={ref} id="partidas" tabIndex={-1} className="mt-16 scroll-mt-24 font-display text-3xl uppercase sm:text-4xl">
      Todas as partidas
    </h2>
  );
}

/** Variações e partidas da família, com a variação escolhida no endereço (`?v=`). */
export function VariacoesDaFamilia({
  variacoes,
  itens,
  familia,
}: {
  variacoes: Variacao[];
  itens: ItemDaBusca[];
  familia: Familia;
}) {
  const params = useSearchParams();
  const [variacao, setVariacao] = useState(() => {
    const v = params.get("v");
    return variacoes.some((x) => x.id === v) ? (v ?? "") : "";
  });

  const titulo = useRef<HTMLHeadingElement>(null);

  /** Escolher rola até a lista e leva o foco a ela; desmarcar na tabela só limpa o filtro. */
  function escolher(id: string) {
    setVariacao(id);
    if (!id) return;
    titulo.current?.scrollIntoView({ block: "start" });
    titulo.current?.focus({ preventScroll: true });
  }

  /** O × do chip some ao clicar: o foco vai para o título da lista. */
  function limpar() {
    setVariacao("");
    titulo.current?.focus({ preventScroll: true });
  }

  return (
    <>
      <TabelaDeVariacoes variacoes={variacoes} ativa={variacao} aoEscolher={escolher} />
      <TituloDasPartidas ref={titulo} />
      <div className="mt-4">
        <BuscaGeral
          itens={itens}
          familias={[familia]}
          ocultarFamilia
          variacoes={variacoes}
          variacao={variacao}
          aoMudarVariacao={limpar}
        />
      </div>
    </>
  );
}
