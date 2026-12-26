"use client";

import { useEffect, useRef, useState, useSyncExternalStore, type FormEvent } from "react";
import { QUANTIDADES, buscarNoChessCom, type Falha, type Quantidade } from "@/lib/chessCom";
import { diagnosticar, type Diagnostico } from "@/lib/diagnostico";
import type { ItemDaBusca } from "@/lib/indice";
import { carregarIndice } from "@/lib/indiceDaBusca";
import { aoMudarMeuCurso, apagarMeuCurso, meuCursoAgora, meuCursoNoServidor } from "@/lib/meuCurso";
import type { Revisao } from "@/lib/revisao";
import { Campo, ESTILO_CONTROLE } from "./Controles";
import { CursoPessoal } from "./CursoPessoal";
import { PRIMARIO } from "./HeroSpeedrun";
import { ResultadoDaAnalise } from "./ResultadoDaAnalise";
import { esquecerAnalises } from "./useAnalisador";
import { useRevisao } from "./useRevisar";
import { useVistos } from "./useVistos";

/** `indice`, `vistos` e `revisao` são os do momento do pedido: marcar um episódio como visto não troca a recomendação na cara da pessoa. */
export type Analise = Diagnostico & { nome: string; pedidas: Quantidade; indice: ItemDaBusca[]; vistos: ReadonlySet<string>; revisao: Revisao };

const AVISOS: Record<Falha | "guia", string> = {
  "nome-invalido": "Digite seu nome de usuário no Chess.com: só letras sem acento, números, _ e -.",
  "nao-encontrado": "O Chess.com não achou esse nome de usuário. Confira se está escrito como no seu perfil.",
  "sem-partidas": "Não achamos partidas públicas recentes nessa conta. Variantes, como o xadrez 960, não entram.",
  "muitos-pedidos": "O Chess.com pediu para esperar um pouco. Tente de novo em um minuto.",
  rede: "Não deu para falar com o Chess.com agora. Confira sua internet e tente de novo.",
  guia: "Não deu para carregar os episódios do Guia agora. Confira sua internet e tente de novo.",
};

// Só na memória da visita: quem abre um episódio e volta encontra a análise; recarregar a página apaga. O que fica guardado é o curso (meuCurso.ts).
let ultima: Analise | null = null;

export function AnaliseDasPartidas() {
  const meu = useSyncExternalStore(aoMudarMeuCurso, meuCursoAgora, meuCursoNoServidor);
  const [digitado, setNome] = useState(() => ultima?.nome);
  const nome = digitado ?? meu?.nome ?? "";
  const [quantidade, setQuantidade] = useState<Quantidade>(() => ultima?.pedidas ?? 10);
  const [analise, setAnalise] = useState(() => ultima);
  const [falha, setFalha] = useState<keyof typeof AVISOS | null>(null);
  const [carregando, setCarregando] = useState(false);
  const vistos = useVistos();
  const revisao = useRevisao();
  const campo = useRef<HTMLInputElement>(null);
  const titulo = useRef<HTMLHeadingElement>(null);
  const tituloDoCurso = useRef<HTMLHeadingElement>(null);
  const acabou = useRef(false);
  /** O pedido que vale: a resposta que chega depois de "Apagar tudo" é ignorada. */
  const pedido = useRef(0);
  const [apagou, setApagou] = useState(false);

  // Só depois de um pedido: quem volta à página não perde a altura da rolagem.
  useEffect(() => {
    if (!acabou.current || !analise) return;
    acabou.current = false;
    titulo.current?.focus();
  }, [analise]);

  async function analisar(meuPedido: number) {
    const indice = carregarIndice().catch(() => null);
    const busca = await buscarNoChessCom(nome, quantidade);
    if ("falha" in busca) return busca.falha;
    const itens = await indice;
    if (!itens) return "guia";
    if (pedido.current !== meuPedido) return null;
    ultima = { ...diagnosticar(busca.partidas, itens, vistos, revisao), nome: nome.trim(), pedidas: quantidade, indice: itens, vistos, revisao };
    acabou.current = true;
    setAnalise(ultima);
    return null;
  }

  function aoEnviar(e: FormEvent) {
    e.preventDefault();
    if (carregando) return;
    setCarregando(true);
    setFalha(null);
    setApagou(false);
    const meuPedido = ++pedido.current;
    void analisar(meuPedido).then((erro) => {
      if (pedido.current !== meuPedido) return;
      setCarregando(false);
      setFalha(erro);
      if (!erro) return;
      // O resultado anterior sai: não pode parecer resposta ao nome novo.
      ultima = null;
      setAnalise(null);
      if (erro === "nome-invalido" || erro === "nao-encontrado") campo.current?.focus();
    });
  }

  function apagarTudo() {
    pedido.current++;
    ultima = null;
    esquecerAnalises();
    apagarMeuCurso();
    setAnalise(null);
    setCarregando(false);
    setFalha(null);
    setNome(undefined);
    setApagou(true);
    campo.current?.focus();
  }

  return (
    // Muda de altura a cada análise: fora das entradas ao rolar (ver MovimentoGlobal).
    <div data-sem-revelar className="mt-8">
      <form onSubmit={aoEnviar} noValidate className="max-w-xl">
        <Campo rotulo="Seu nome de usuário no Chess.com">
          <input
            ref={campo}
            type="text"
            value={nome}
            onChange={(e) => setNome(e.target.value)}
            autoComplete="off"
            autoCapitalize="none"
            autoCorrect="off"
            spellCheck={false}
            maxLength={60}
            aria-invalid={falha === "nome-invalido" || falha === "nao-encontrado"}
            aria-describedby="aviso-da-analise privacidade-da-analise"
            className={ESTILO_CONTROLE}
          />
        </Campo>
        <fieldset className="mt-5">
          <legend className="font-meta text-xs text-suave">Quantas partidas, das mais recentes</legend>
          <div className="mt-1.5 flex gap-2">
            {QUANTIDADES.map((q) => (
              <label
                key={q}
                className="flex min-h-11 min-w-16 cursor-pointer items-center justify-center rounded-sm border border-suave/60 px-4 font-meta text-suave has-checked:border-foreground has-checked:bg-card-alto has-checked:text-foreground has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-destaque"
              >
                <input type="radio" name="quantidade" value={q} checked={quantidade === q} onChange={() => setQuantidade(q)} className="sr-only" />
                {q}
              </label>
            ))}
          </div>
        </fieldset>
        <button type="submit" aria-disabled={carregando} className={`${PRIMARIO} mt-6 cursor-pointer aria-disabled:cursor-wait aria-disabled:opacity-70`}>
          Analisar minhas partidas
        </button>
        <p role="status" className="mt-3 font-meta text-sm text-suave empty:hidden">
          {carregando && "Buscando suas partidas no Chess.com…"}
          {apagou && "Apagado deste aparelho: nome, análise, curso e erros."}
        </p>
        <p id="aviso-da-analise" role="alert" className="mt-3 empty:hidden">
          {falha && AVISOS[falha]}
        </p>
        <p id="privacidade-da-analise" className="mt-4 text-sm text-suave">
          Seu navegador pede ao Chess.com só a lista das suas partidas públicas, sem senha. A análise roda no seu aparelho, e o Guia não recebe seu nome nem suas
          partidas. Se você montar um curso, ele fica guardado só neste navegador, com o nome, o resumo das partidas e as posições dos seus erros, e você apaga quando
          quiser. Sem curso, tudo some ao recarregar ou fechar a página. Uma partida que acabou agora pode demorar a aparecer.
        </p>
      </form>
      {meu ? (
        <CursoPessoal meu={meu} titulo={tituloDoCurso} comAnalise={analise !== null} aoAnalisarDeNovo={() => campo.current?.focus()} aoApagar={apagarTudo} />
      ) : (
        !analise && <p className="mt-10 max-w-2xl border-t border-borda pt-6 text-suave">Quer um curso só seu? Primeiro analise suas partidas. Com o resultado, você monta uma sequência curta de episódios e tenta de novo os seus próprios erros.</p>
      )}
      {analise && !carregando && <ResultadoDaAnalise analise={analise} titulo={titulo} meu={meu} aoMontar={() => tituloDoCurso.current?.focus()} />}
    </div>
  );
}
