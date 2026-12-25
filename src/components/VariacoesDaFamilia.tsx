"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useMemo, useRef, useState, type Ref } from "react";
import { idDaVariacao } from "@/lib/busca";
import type { GrupoDeVariacoes, ItemDaBusca, Variacao } from "@/lib/indice";
import { VARIACOES_DIVIDIDAS } from "@/lib/linksAntigos";
import { plural } from "@/lib/placar";
import { BuscaGeral } from "./BuscaGeral";
import { lancesEmPortugues } from "@/lib/traduzirAbertura";
import { chaveDaPartida } from "@/lib/vistos";
import { CelulaDoPlacar, NomeClicavel, estiloDaLinha } from "./CelulasDaTabela";
import { TabelaDeSistemas } from "./TabelaDeSistemas";
import { useVistos } from "./useVistos";
import { VariacaoQueMudou } from "./VariacaoQueMudou";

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
                className={estiloDaLinha(Boolean(aoEscolher), v.id === ativa)}
              >
                <td className="py-2 pr-3">
                  <NomeClicavel
                    nome={v.nome}
                    ativo={v.id === ativa}
                    aoClicar={aoEscolher && (() => aoEscolher(v.id === ativa ? "" : v.id))}
                  />
                </td>
                <td className="py-2 pr-3 font-mono">{v.partidas}</td>
                <CelulaDoPlacar placar={v.placar} />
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
export function TituloDasPartidas({
  ref,
  recorte,
  temTabuleiro,
}: {
  ref?: Ref<HTMLHeadingElement>;
  /** O sistema ou a variação que filtra a lista; sem ele, a lista é a da família. */
  recorte?: { nome: string; partidas: number };
  temTabuleiro: boolean;
}) {
  return (
    <>
      <h2 ref={ref} id="partidas" tabIndex={-1} className="mt-16 font-display text-3xl uppercase sm:text-4xl">
        {recorte ? `${recorte.nome}: ${plural(recorte.partidas, "partida", "partidas")}` : "Todas as partidas"}
      </h2>
      {temTabuleiro && (
        <a href="#titulo-tabuleiro" className="inline-flex min-h-11 items-center text-sm underline underline-offset-4 hover:text-destaque">
          Ver os lances no tabuleiro ↑
        </a>
      )}
    </>
  );
}

/** O link pedia um filtro que não existe: leva a tela até o aviso, que fica abaixo do tabuleiro. */
function AvisoDeLinkInvalido({ filtro, familia }: { filtro: string; familia: string }) {
  const aviso = useRef<HTMLParagraphElement>(null);
  useEffect(() => {
    aviso.current?.scrollIntoView({ block: "start" });
    aviso.current?.focus({ preventScroll: true });
  }, []);
  return (
    <p ref={aviso} tabIndex={-1} className="mt-4 rounded-sm border border-destaque p-4 outline-none">
      Não encontramos {filtro} deste link na família {familia}. As partidas abaixo estão sem esse filtro.{" "}
      <Link href="/aberturas/" className="underline underline-offset-4 hover:text-destaque">
        Ver todas as aberturas
      </Link>
    </p>
  );
}

type PropsDaFamilia = {
  variacoes: Variacao[];
  grupos: GrupoDeVariacoes[];
  itens: ItemDaBusca[];
  familia: Familia;
  temTabuleiro: boolean;
};

export function VariacoesDaFamilia(props: PropsDaFamilia) {
  return (
    <VariacaoQueMudou familia={props.familia.slug}>
      <RecorteDaFamilia {...props} />
    </VariacaoQueMudou>
  );
}

/** As duas partes de uma variação dividida, para o link antigo ainda chegar ao conjunto inteiro. */
function conjuntoDividido(familia: string, variacoes: Variacao[]) {
  const d = VARIACOES_DIVIDIDAS[familia];
  const partes = [d?.variacao, d?.separada].map((id) => variacoes.find((v) => v.id === id)).filter((v) => v !== undefined);
  return d && partes.length === 2 ? { ...d.conjunto, variacoes: partes, partidas: partes[0].partidas + partes[1].partidas } : undefined;
}

/** Sistemas, variações e partidas da família, com a escolha no endereço (`?sistema=` ou `?v=`). */
function RecorteDaFamilia({ variacoes, grupos, itens, familia, temTabuleiro }: PropsDaFamilia) {
  const params = useSearchParams();
  const dividida = conjuntoDividido(familia.slug, variacoes);
  // Um recorte por vez. Se o endereço trouxer os dois, vale a variação, que é o mais específico.
  const [variacao, setVariacao] = useState(() => {
    const v = params.get("v");
    return variacoes.some((x) => x.id === v) ? (v ?? "") : "";
  });
  const [sistema, setSistema] = useState(() => {
    const s = params.get("sistema");
    return !variacao && s !== "outras" && (grupos.some((g) => g.id === s) || s === dividida?.id) ? (s ?? "") : "";
  });

  const [naoEncontrado, setNaoEncontrado] = useState(() => {
    if (variacao) return "";
    if (params.get("v")) return "a variação";
    return params.get("sistema") && !sistema ? "o sistema" : "";
  });

  const titulo = useRef<HTMLHeadingElement>(null);

  /** Escolher rola até a lista e leva o foco a ela; desmarcar na tabela só limpa o filtro. */
  function escolher(novo: { sistema?: string; variacao?: string }) {
    setSistema(novo.sistema ?? "");
    setVariacao(novo.variacao ?? "");
    setNaoEncontrado("");
    if (!novo.sistema && !novo.variacao) return;
    titulo.current?.scrollIntoView({ block: "start" });
    titulo.current?.focus({ preventScroll: true });
  }

  /** O × do chip some ao clicar: o foco vai para o título da lista. */
  function limpar() {
    escolher({});
    titulo.current?.focus({ preventScroll: true });
  }

  const escolhido = grupos.find((g) => g.id === sistema) ?? (sistema && sistema === dividida?.id ? dividida : undefined);
  const variacaoEscolhida = variacoes.find((v) => v.id === variacao);
  const pai = grupos.find((g) => g.id !== "outras" && g.variacoes.length > 1 && g.variacoes.some((v) => v.id === variacao));
  const itensDoRecorte = useMemo(() => {
    const ids = escolhido && new Set(escolhido.variacoes.map((v) => v.id));
    return ids ? itens.filter((i) => ids.has(idDaVariacao(i.a))) : itens;
  }, [itens, escolhido]);

  const vistos = useVistos();
  const vistas = useMemo(() => {
    const porVariacao = new Map<string, number>();
    for (const i of itens) {
      if (!vistos.has(chaveDaPartida(i.lp))) continue;
      const id = idDaVariacao(i.a);
      porVariacao.set(id, (porVariacao.get(id) ?? 0) + 1);
    }
    return porVariacao;
  }, [itens, vistos]);

  return (
    <>
      {naoEncontrado && <AvisoDeLinkInvalido filtro={naoEncontrado} familia={familia.nome} />}
      {grupos.length > 0 ? (
        <TabelaDeSistemas
          grupos={grupos}
          sistema={sistema}
          variacao={variacao}
          vistas={vistas}
          aoEscolherSistema={(id) => escolher({ sistema: id })}
          aoEscolherVariacao={(id) => escolher({ variacao: id })}
        />
      ) : (
        <TabelaDeVariacoes variacoes={variacoes} ativa={variacao} aoEscolher={(id) => escolher({ variacao: id })} />
      )}
      <TituloDasPartidas ref={titulo} recorte={escolhido ?? variacaoEscolhida} temTabuleiro={temTabuleiro} />
      {escolhido && (
        <p className="mt-4">
          <span className="inline-flex items-center gap-2 rounded-sm border border-destaque py-1 pr-1 pl-3 text-sm">
            Sistema: {escolhido.nome}
            <button
              type="button"
              onClick={limpar}
              aria-label={`Limpar o filtro de sistema (${escolhido.nome})`}
              className="-my-1 inline-flex size-11 items-center justify-center rounded-sm hover:bg-destaque/15"
            >
              ×
            </button>
          </span>
        </p>
      )}
      {dividida && variacao === dividida.variacoes[0].id && (
        <p className="mt-4 rounded-sm border border-destaque p-4 text-sm">
          Esta variação foi dividida. Aqui estão {dividida.variacoes[0].partidas} partidas; as outras{" "}
          {dividida.variacoes[1].partidas} ganharam nome próprio: {lancesEmPortugues(dividida.variacoes[1].nome)}.{" "}
          <button
            type="button"
            onClick={() => escolher({ sistema: dividida.id })}
            className="cursor-pointer underline underline-offset-4 hover:text-destaque"
          >
            Ver as {dividida.partidas} juntas
          </button>
        </p>
      )}
      {pai && (
        <p className="mt-4 text-sm text-suave">
          Esta variação faz parte de{" "}
          <button
            type="button"
            onClick={() => escolher({ sistema: pai.id })}
            className="cursor-pointer text-foreground underline underline-offset-4 hover:text-destaque"
          >
            {pai.nome}
          </button>
          : {pai.partidas} partidas.
        </p>
      )}
      <div className="mt-4">
        <BuscaGeral
          itens={itensDoRecorte}
          familias={[familia]}
          estudo={escolhido?.nome ?? (variacaoEscolhida ? lancesEmPortugues(variacaoEscolhida.nome) : familia.nome)}
          variacoes={variacoes}
          variacao={variacao}
          sistema={sistema}
          aoMudarVariacao={(id) => (id ? escolher({ variacao: id }) : limpar())}
        />
      </div>
    </>
  );
}
