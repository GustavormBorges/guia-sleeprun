"use client";

import Link from "next/link";
import { useRef, useState, type RefObject } from "react";
import { PAGINA_DO_CONCEITO } from "@/lib/conceitoDoErro";
import { depoisDaTentativa, filaDeErros, julgar, posicaoDoErro, type ErroGuardado, type Resposta } from "@/lib/errosParaRever";
import { explicarConceito, lancePorExtenso, NOME_DO_CONCEITO, numeroDoLance } from "@/lib/explicarErro";
import type { ItemDaBusca } from "@/lib/indice";
import { licoesDe } from "@/lib/licoesDosConceitos";
import { guardarErro } from "@/lib/meuCurso";
import { plural } from "@/lib/placar";
import { escreverPosicao } from "@/lib/tabuleiro";
import { aplicar } from "@/lib/taticas";
import { ListaDeItens } from "./ListaDeVideos";
import { casasDe, TabuleiroParaJogar } from "./TabuleiroParaJogar";
import { TabuleiroSvg } from "./TabuleiroSvg";

const ACAO = "inline-flex min-h-11 cursor-pointer items-center rounded-sm border border-suave/60 px-4 font-meta text-sm hover:bg-card-alto";
const LINK = "underline decoration-suave/40 underline-offset-4 hover:text-destaque";
const DATA = new Intl.DateTimeFormat("pt-BR", { day: "numeric", month: "numeric", year: "numeric" });

/** Sem motor aqui: outro lance nunca é chamado de errado. */
const VEREDITO: Record<Resposta, string> = {
  melhor: "É a opção que o motor preferiu.",
  mate: "É xeque-mate.",
  mesmo: "Foi o que você jogou na partida, e custou caro. Há uma opção melhor.",
  outro: "Não é a opção que o motor preferiu, mas pode ser um bom lance também: o Guia não conferiu este.",
  desistiu: "Esta é a opção que o motor preferiu.",
};

type PropsDoErro = { erro: ErroGuardado; indice: ItemDaBusca[] | null; titulo: RefObject<HTMLHeadingElement | null>; aoResponder: () => void; aoSeguir: (() => void) | null };

/** Uma posição para tentar. O conceito e o episódio só aparecem no fim: antes, entregariam a resposta. */
function UmErro({ erro: e, indice, titulo, aoResponder, aoSeguir }: PropsDoErro) {
  const [tentativa, setTentativa] = useState<{ lance: string; resposta: Resposta } | null>(null);
  /** Só a primeira resposta da vez decide quando o erro volta. */
  const respondeu = useRef(false);
  const resultado = useRef<HTMLParagraphElement>(null);
  const p = posicaoDoErro(e);
  if (!p) return null;

  function responder(lance: string, resposta: Resposta) {
    setTentativa({ lance, resposta });
    if (!respondeu.current) {
      respondeu.current = true;
      aoResponder();
      guardarErro(depoisDaTentativa(e, resposta, Date.now()));
    }
    // O tabuleiro de jogar sai da tela: o foco vai para a resposta.
    setTimeout(() => resultado.current?.focus());
  }

  const acabou = tentativa !== null && tentativa.resposta !== "mesmo" && tentativa.resposta !== "outro";
  const licoes = acabou && indice ? licoesDe(e.conceito) : [];
  const licao = licoes[0];
  const item = licao && indice?.find((i) => i.t === licao.t && i.e === licao.e);
  const [origem, destino] = tentativa ? casasDe(tentativa.lance) : [];
  return (
    <div className="mt-3 gap-x-8 lg:flex">
      <div className="max-w-md max-sm:-mx-4 lg:w-112 lg:shrink-0">
        {tentativa ? (
          <TabuleiroSvg
            posicao={escreverPosicao(aplicar(p.casas, tentativa.lance))}
            invertido={p.cor === "pretas"}
            coordenadas
            destaque={[origem, destino]}
            deslize={{ de: origem, para: destino, id: 1 }}
            className="block w-full"
            rotulo={`Tabuleiro depois de ${lancePorExtenso(p.posicao, tentativa.lance)}`}
          />
        ) : (
          <TabuleiroParaJogar casas={p.casas} posicao={p.posicao} cor={p.cor} legais={p.legais} aoJogar={(l) => responder(l, julgar(e, p, l))} />
        )}
      </div>
      <div className="mt-4 max-w-md min-w-0 lg:mt-0">
        <h4 ref={titulo} tabIndex={-1} className="scroll-mt-24 font-display text-xl outline-none">
          Lance {numeroDoLance(p.passo)}, você de {p.cor}
        </h4>
        <p className="font-meta text-sm text-suave">
          {e.abertura} · {DATA.format(e.fim * 1000)} ·{" "}
          <a href={e.link} target="_blank" rel="noopener noreferrer" className={`${LINK} -my-3 inline-block py-3`}>
            Chess.com
          </a>
        </p>
        <p ref={resultado} tabIndex={-1} role="status" className="mt-3 outline-none">
          {tentativa ? (
            <>
              <strong>{tentativa.resposta === "desistiu" ? "Resposta" : "Você tentou"}: {lancePorExtenso(p.posicao, tentativa.lance)}.</strong> {VEREDITO[tentativa.resposta]}
            </>
          ) : (
            "Nesta posição, um lance seu custou caro. O que você jogaria agora?"
          )}
        </p>
        {!acabou && (
          <div className="mt-4 flex flex-wrap gap-2">
            {tentativa && (
              <button
                type="button"
                className={ACAO}
                onClick={() => {
                  setTentativa(null);
                  setTimeout(() => titulo.current?.focus());
                }}
              >
                Tentar de novo
              </button>
            )}
            <button type="button" className={ACAO} onClick={() => responder(e.melhor, "desistiu")}>
              Ver a opção melhor
            </button>
          </div>
        )}
        {acabou && (
          <>
            <p className="mt-3">Na partida, você jogou: {lancePorExtenso(p.posicao, p.jogado)}.</p>
            <p className="mt-2">
              Conceito:{" "}
              <Link href={`/conceitos/${PAGINA_DO_CONCEITO[e.conceito.tatica]}/`} className={LINK}>
                {NOME_DO_CONCEITO[e.conceito.tatica]}
              </Link>
              . Naquele lance, {explicarConceito(e.conceito)}.
            </p>
            {aoSeguir && (
              <button type="button" className={`${ACAO} mt-4`} onClick={aoSeguir}>
                Próximo erro →
              </button>
            )}
            {item && (
              <>
                <p className="mt-5 text-sm text-suave">Um episódio sobre isso. Uma das lições é: {licao.texto}</p>
                <ListaDeItens itens={[item]} />
              </>
            )}
          </>
        )}
      </div>
    </div>
  );
}

type Props = {
  erros: ErroGuardado[];
  indice: ItemDaBusca[] | null;
  /** O erro na tela; null: o primeiro da fila. */
  escolhido: string | null;
  aoEscolher: (id: string | null) => void;
  titulo: RefObject<HTMLHeadingElement | null>;
};

/** Os erros da pessoa que estão na hora de tentar de novo, um de cada vez. */
export function ReverErros({ erros, indice, escolhido, aoEscolher, titulo }: Props) {
  // Quem deixa a página aberta de um dia para o outro vê a fila de hoje ao responder ou recarregar.
  const [agora, setAgora] = useState(() => Date.now());
  const fila = filaDeErros(erros, agora);
  const erro = erros.find((e) => e.id === escolhido) ?? fila.agora[0];
  const seguinte = fila.agora.find((e) => e.id !== erro?.id);
  if (erros.length === 0) return null;
  return (
    <section id="rever-erros" aria-labelledby="titulo-rever-erros" className="scroll-mt-24">
      <h3 id="titulo-rever-erros" className="mt-10 font-display text-xl">
        Tente de novo os seus erros
      </h3>
      <p className="mt-2 max-w-2xl text-suave">
        {fila.agora.length > 0
          ? `${plural(fila.agora.length, "posição sua para tentar", "posições suas para tentar")} hoje.`
          : fila.proximaVolta
            ? `Nada para tentar hoje. A próxima posição volta em ${DATA.format(fila.proximaVolta)}.`
            : "Você já passou por todas as posições guardadas."}{" "}
        Quem acerta de primeira revê em 7 dias, depois em 21, e a posição sai da fila; quem repete o lance ou pede a resposta revê em 2 dias.
      </p>
      {erro && (
        <UmErro
          key={erro.id}
          erro={erro}
          indice={indice}
          titulo={titulo}
          aoResponder={() => {
            // A resposta tira o erro da fila: ele fica preso na tela até a pessoa seguir.
            aoEscolher(erro.id);
            setAgora(Date.now());
          }}
          aoSeguir={
            seguinte
              ? () => {
                  aoEscolher(seguinte.id);
                  setTimeout(() => titulo.current?.focus());
                }
              : null
          }
        />
      )}
    </section>
  );
}
