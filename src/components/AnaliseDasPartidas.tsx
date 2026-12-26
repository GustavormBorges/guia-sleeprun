"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { QUANTIDADES, buscarNoChessCom, type Falha, type Quantidade } from "@/lib/chessCom";
import { diagnosticar, type Diagnostico } from "@/lib/diagnostico";
import type { ItemDaBusca } from "@/lib/indice";
import { carregarIndice } from "@/lib/indiceDaBusca";
import type { Revisao } from "@/lib/revisao";
import { Campo, ESTILO_CONTROLE } from "./Controles";
import { PRIMARIO } from "./HeroSpeedrun";
import { ResultadoDaAnalise } from "./ResultadoDaAnalise";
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

// Só na memória da visita: quem abre um episódio e volta encontra a análise; recarregar a página apaga tudo.
let ultima: Analise | null = null;

export function AnaliseDasPartidas() {
  const [nome, setNome] = useState(() => ultima?.nome ?? "");
  const [quantidade, setQuantidade] = useState<Quantidade>(() => ultima?.pedidas ?? 10);
  const [analise, setAnalise] = useState(() => ultima);
  const [falha, setFalha] = useState<keyof typeof AVISOS | null>(null);
  const [carregando, setCarregando] = useState(false);
  const vistos = useVistos();
  const revisao = useRevisao();
  const campo = useRef<HTMLInputElement>(null);
  const titulo = useRef<HTMLHeadingElement>(null);
  const acabou = useRef(false);

  // Só depois de um pedido: quem volta à página não perde a altura da rolagem.
  useEffect(() => {
    if (!acabou.current || !analise) return;
    acabou.current = false;
    titulo.current?.focus();
  }, [analise]);

  async function analisar() {
    const indice = carregarIndice().catch(() => null);
    const busca = await buscarNoChessCom(nome, quantidade);
    if ("falha" in busca) return busca.falha;
    const itens = await indice;
    if (!itens) return "guia";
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
    void analisar().then((erro) => {
      setCarregando(false);
      setFalha(erro);
      if (!erro) return;
      // O resultado anterior sai: não pode parecer resposta ao nome novo.
      ultima = null;
      setAnalise(null);
      if (erro === "nome-invalido" || erro === "nao-encontrado") campo.current?.focus();
    });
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
        </p>
        <p id="aviso-da-analise" role="alert" className="mt-3 empty:hidden">
          {falha && AVISOS[falha]}
        </p>
        <p id="privacidade-da-analise" className="mt-4 text-sm text-suave">
          Seu navegador pede ao Chess.com só a lista das suas partidas públicas, sem senha. A análise roda no seu aparelho. O Guia não recebe nem guarda seu nome ou suas partidas: ao
          recarregar ou fechar a página, tudo some. Uma partida que acabou agora pode demorar a aparecer.
        </p>
      </form>
      {analise && !carregando && <ResultadoDaAnalise analise={analise} titulo={titulo} />}
    </div>
  );
}
