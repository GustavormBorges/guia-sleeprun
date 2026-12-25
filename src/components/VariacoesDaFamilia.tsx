"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useMemo, useRef, useState, type Ref } from "react";
import { idDaVariacao } from "@/lib/busca";
import type { GrupoDeVariacoes, ItemDaBusca, Variacao } from "@/lib/indice";
import { VARIACOES_DIVIDIDAS } from "@/lib/linksAntigos";
import { BuscaGeral } from "./BuscaGeral";
import { lancesEmPortugues } from "@/lib/traduzirAbertura";
import { chaveDaPartida } from "@/lib/vistos";
import { CapitulosDaAbertura } from "./CapitulosDaAbertura";
import { useVistos } from "./useVistos";
import { VariacaoQueMudou } from "./VariacaoQueMudou";

type Familia = { slug: string; nome: string };

/** Título da lista; fica também no HTML gerado, antes de o filtro carregar. */
export function TituloDasPartidas({ ref, recorte, aoLimpar }: { ref?: Ref<HTMLHeadingElement>; recorte?: string; aoLimpar?: () => void }) {
  return (
    <div className="mt-12 flex flex-wrap items-center justify-between gap-x-4">
      <h2 ref={ref} id="partidas" tabIndex={-1} className="font-display text-3xl uppercase">
        {recorte ?? "Todas as partidas"}
      </h2>
      {recorte && (
        <button type="button" onClick={aoLimpar} className="min-h-11 cursor-pointer font-mono text-xs text-suave underline underline-offset-4 hover:text-destaque">
          × Ver a abertura toda
        </button>
      )}
    </div>
  );
}

/** O link pedia um filtro que não existe: leva a tela até o aviso. */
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

export type PropsDaFamilia = {
  variacoes: Variacao[];
  grupos: GrupoDeVariacoes[];
  itens: ItemDaBusca[];
  familia: Familia;
  /** Avisa qual formação o tabuleiro deve mostrar ("s:alapin", "v:…"); vazio sem capítulo. */
  aoMudarCapitulo: (formacao: string) => void;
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
function RecorteDaFamilia({ variacoes, grupos, itens, familia, aoMudarCapitulo }: PropsDaFamilia) {
  const params = useSearchParams();
  const dividida = conjuntoDividido(familia.slug, variacoes);
  // Um recorte por vez. Se o endereço trouxer os dois, vale a variação, que é o mais específico.
  const [variacao, setVariacao] = useState(() => {
    const v = params.get("v");
    return variacoes.some((x) => x.id === v) ? (v ?? "") : "";
  });
  const [sistema, setSistema] = useState(() => {
    const s = params.get("sistema");
    return !variacao && (grupos.some((g) => g.id === s) || s === dividida?.id) ? (s ?? "") : "";
  });

  const [naoEncontrado, setNaoEncontrado] = useState(() => {
    if (variacao) return "";
    if (params.get("v")) return "a variação";
    return params.get("sistema") && !sistema ? "o sistema" : "";
  });

  const titulo = useRef<HTMLHeadingElement>(null);

  // Vale também para quem chega por link. O conjunto dividido não tem formação própria: fica a da parte maior.
  const formacao = variacao ? `v:${variacao}` : sistema && sistema === dividida?.id ? `v:${dividida.variacoes[0].id}` : sistema && `s:${sistema}`;
  useEffect(() => aoMudarCapitulo(formacao), [formacao, aoMudarCapitulo]);

  /** Nos capítulos a tela não se mexe: o que muda é o tabuleiro e a lista. */
  function escolherCapitulo(novo: { sistema?: string; variacao?: string }) {
    setSistema(novo.sistema ?? "");
    setVariacao(novo.variacao ?? "");
    setNaoEncontrado("");
  }

  /** De dentro da lista, escolher volta ao começo dela e leva o foco junto. */
  function escolher(novo: { sistema?: string; variacao?: string }) {
    escolherCapitulo(novo);
    if (!novo.sistema && !novo.variacao) return;
    titulo.current?.scrollIntoView({ block: "start" });
    titulo.current?.focus({ preventScroll: true });
  }

  /** O "Ver a abertura toda" some ao clicar: o foco vai para o título da lista. */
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
  // Só conta o que dá para marcar: partida sem vídeo deixaria o capítulo sem nunca chegar a 100%.
  const progresso = useMemo(() => {
    const porVariacao = new Map<string, { vistas: number; total: number }>();
    for (const i of itens) {
      if (i.sv) continue;
      const id = idDaVariacao(i.a);
      const atual = porVariacao.get(id) ?? { vistas: 0, total: 0 };
      porVariacao.set(id, { vistas: atual.vistas + Number(vistos.has(chaveDaPartida(i.lp))), total: atual.total + 1 });
    }
    return porVariacao;
  }, [itens, vistos]);
  const recorte = escolhido?.nome ?? (variacaoEscolhida && lancesEmPortugues(variacaoEscolhida.nome));

  return (
    <>
      {naoEncontrado && <AvisoDeLinkInvalido filtro={naoEncontrado} familia={familia.nome} />}
      <CapitulosDaAbertura
        grupos={grupos}
        variacoes={variacoes}
        sistema={sistema}
        variacao={variacao}
        progresso={progresso}
        aoEscolherSistema={(id) => escolherCapitulo({ sistema: id })}
        aoEscolherVariacao={(id) => escolherCapitulo({ variacao: id })}
      />
      <TituloDasPartidas ref={titulo} recorte={recorte} aoLimpar={limpar} />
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
          estudo={recorte ?? familia.nome}
          variacao={variacao}
          sistema={sistema}
          aoMudarVariacao={(id) => (id ? escolher({ variacao: id }) : limpar())}
        />
      </div>
    </>
  );
}
