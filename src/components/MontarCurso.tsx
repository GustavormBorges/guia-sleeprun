"use client";

import { useState } from "react";
import { antesEDepois, guardarResumo, resumir } from "@/lib/antesEDepois";
import { limparNome } from "@/lib/chessCom";
import { montarCurso } from "@/lib/cursoPessoal";
import type { ConceitoNasPartidas } from "@/lib/diagnosticoPorConceito";
import { errosDasPartidas, filaDeErros, juntarErros } from "@/lib/errosParaRever";
import { guardarMeuCurso, type MeuCurso } from "@/lib/meuCurso";
import type { Analise } from "./AnaliseDasPartidas";
import { AntesEDepois } from "./AntesEDepois";
import { PRIMARIO } from "./HeroSpeedrun";
import { analiseDe } from "./useAnalisador";
import { useRevisao } from "./useRevisar";
import { useVistos } from "./useVistos";

type Props = { analise: Analise; conceitos: ConceitoNasPartidas[]; analisadas: number; analisando: boolean; meu: MeuCurso | null; aoMontar: () => void };

/** Do diagnóstico para o curso. É aqui, e só aqui, que algo da pessoa passa a ficar guardado no aparelho. */
export function MontarCurso({ analise: a, conceitos, analisadas, analisando, meu, aoMontar }: Props) {
  const vistos = useVistos();
  const revisao = useRevisao();
  const [vazio, setVazio] = useState(false);
  const nome = limparNome(a.nome) ?? a.nome;
  const mesmo = meu?.nome === nome ? meu : null;

  function montar() {
    if (analisando) return;
    const em = Date.now();
    const erros = juntarErros(mesmo?.erros ?? [], errosDasPartidas(a.partidas, analiseDe));
    const curso = montarCurso({ diagnostico: a, conceitos, analisadas, erros: filaDeErros(erros, em).agora, indice: a.indice, vistos, revisao, em });
    setVazio(!curso);
    if (!curso) return;
    guardarMeuCurso({ v: 1, nome, diagnosticos: guardarResumo(mesmo?.diagnosticos ?? [], resumir(a.partidas, analiseDe, em)), curso, erros });
    // O curso entra acima do resultado: o foco vai até ele depois de desenhado.
    setTimeout(aoMontar);
  }

  return (
    <>
      {mesmo && !analisando && <AntesEDepois comparacao={antesEDepois(mesmo.diagnosticos, resumir(a.partidas, analiseDe, 0))} />}
      <h3 id="montar-curso" className="mt-10 scroll-mt-24 font-display text-xl">
        {mesmo ? "Remontar o seu curso" : "Um curso com estas partidas"}
      </h3>
      <p className="mt-2 max-w-2xl text-suave">
        Até oito episódios do Krikor, em capítulos curtos, pela abertura em que você mais perdeu e pelos conceitos dos seus erros. Fica guardado só neste navegador.
        {analisadas === 0 && !analisando && " Como você ainda não procurou seus erros, ele sai só pelas aberturas; dá para remontar depois."}
        {mesmo && " O curso atual é trocado; o que você já viu continua marcado, e os erros guardados continuam."}
        {meu && !mesmo && ` Isto troca o curso guardado de ${meu.nome}, com o diagnóstico e os erros dele.`}
      </p>
      <button type="button" onClick={montar} aria-disabled={analisando} className={`${PRIMARIO} mt-4 cursor-pointer aria-disabled:cursor-default aria-disabled:opacity-70`}>
        {mesmo ? "Remontar meu curso" : "Montar meu curso"}
      </button>
      <p role="status" className="mt-3 max-w-2xl text-sm text-suave empty:hidden">
        {analisando && "Espere a análise terminar, ou pare a análise, para o curso usar os seus erros."}
        {vazio && !analisando && "Não sobrou o que pôr no curso: o Guia não tem episódio novo para estas aberturas, e não há erro com conceito para rever."}
      </p>
    </>
  );
}
