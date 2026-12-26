"use client";

import { useEffect, useRef, useState, type RefObject } from "react";
import { antesEDepois } from "@/lib/antesEDepois";
import { andamentoDoCurso, type CapituloDoCurso } from "@/lib/cursoPessoal";
import type { ItemDaBusca } from "@/lib/indice";
import { carregarIndice } from "@/lib/indiceDaBusca";
import { ficouGravado, type MeuCurso } from "@/lib/meuCurso";
import { plural } from "@/lib/placar";
import { formatarHoras } from "@/lib/tempoNoVideo";
import { chaveDaPartida } from "@/lib/vistos";
import { AntesEDepois } from "./AntesEDepois";
import { BarraDeProgresso } from "./BarraDeProgresso";
import { PRIMARIO } from "./HeroSpeedrun";
import { ListaDeItens } from "./ListaDeVideos";
import { Peao } from "./Peao";
import { ProximaPartida } from "./ProximaPartida";
import { ReverErros } from "./ReverErros";
import { useRevisao } from "./useRevisar";
import { useVistos } from "./useVistos";

const NOTA = "inline-flex min-h-11 cursor-pointer items-center font-meta text-sm text-suave underline decoration-suave/40 underline-offset-4 hover:text-foreground";
const episodios = (n: number) => plural(n, "episódio", "episódios");

/** "2 episódios e 1 erro seu para tentar". */
function tamanho(c: CapituloDoCurso): string {
  const partes = [...(c.itens.length > 0 ? [episodios(c.itens.length)] : []), ...(c.erro ? ["1 erro seu para tentar"] : [])];
  return partes.join(" e ");
}

type Props = {
  meu: MeuCurso;
  titulo: RefObject<HTMLHeadingElement | null>;
  /** Com uma análise na tela, a comparação é a dela. */
  comAnalise: boolean;
  aoAnalisarDeNovo: () => void;
  aoApagar: () => void;
};

/** O curso guardado: a próxima partida, os capítulos, os erros para tentar de novo e o botão de apagar. */
export function CursoPessoal({ meu, titulo, comAnalise, aoAnalisarDeNovo, aoApagar }: Props) {
  const { curso, erros, diagnosticos } = meu;
  const vistos = useVistos();
  const revisao = useRevisao();
  const [indice, setIndice] = useState<Map<string, ItemDaBusca> | "erro" | null>(null);
  const [escolhido, setEscolhido] = useState<string | null>(null);
  const [apagando, setApagando] = useState(false);
  const tituloDoErro = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    if (indice instanceof Map) return;
    let vivo = true;
    carregarIndice().then(
      (itens) => vivo && setIndice(new Map(itens.map((i) => [chaveDaPartida(i.lp), i]))),
      () => vivo && setIndice("erro"),
    );
    return () => {
      vivo = false;
    };
  }, [indice]);

  const a = andamentoDoCurso(curso, vistos, revisao, erros);
  // Os capítulos por onde a pessoa passa nesta visita ficam abertos: a lista não se fecha embaixo do dedo.
  const [inicial, setInicial] = useState({ em: curso.em, capitulo: a.atual ?? 0 });
  if (inicial.em !== curso.em) setInicial({ em: curso.em, capitulo: a.atual ?? 0 });
  const doId = indice instanceof Map ? indice : null;
  const itens = curso.capitulos.flatMap((c) => c.itens.flatMap((i) => doId?.get(i.id) ?? []));
  const tempo = (lista: ItemDaBusca[]) => formatarHoras(lista.reduce((s, i) => s + (i.du ?? 0), 0));
  const faltam = itens.filter((i) => !vistos.has(chaveDaPartida(i.lp)));
  const proxima = a.proxima ? doId?.get(a.proxima) : undefined;
  const capituloDaProxima = curso.capitulos.findIndex((c) => c.itens.some((i) => i.id === a.proxima));
  const guardada = comAnalise ? null : antesEDepois(diagnosticos.slice(0, -1), diagnosticos.at(-1)!);

  function tentar(id: string) {
    setEscolhido(id);
    setTimeout(() => tituloDoErro.current?.focus());
  }

  return (
    <section aria-labelledby="titulo-do-curso" id="curso-pessoal" className="mt-12 border-t border-borda pt-8">
      <h2 id="titulo-do-curso" ref={titulo} tabIndex={-1} className="scroll-mt-24 font-display text-2xl outline-none sm:text-3xl">
        {curso.titulo}
      </h2>
      <p className="mt-2 max-w-2xl wrap-anywhere text-suave">
        {curso.base} {a.episodios > 0 && `${a.episodios === 1 ? "É" : "São"} ${episodios(a.episodios)} do Krikor em ${plural(curso.capitulos.length, "capítulo", "capítulos")}`}
        {doId && a.episodios > 0 && `, ${tempo(itens)} de vídeo${a.vistos > 0 && faltam.length > 0 ? `; faltam ${tempo(faltam)}` : ""}`}
        {a.episodios > 0 && "."}
      </p>
      {!ficouGravado() && (
        <p role="alert" className="mt-3 max-w-2xl">
          Este navegador não deixou guardar o curso: ele some quando você fechar a página.
        </p>
      )}
      {a.episodios > 0 && (
        <div className="mt-4 max-w-md">
          <BarraDeProgresso vistas={a.vistos} total={a.episodios} rotulo={a.paraRever > 0 ? `${a.paraRever} para rever` : undefined} />
        </div>
      )}
      {indice === "erro" && (
        <p role="alert" className="mt-4 text-suave">
          Não deu para carregar os episódios agora. Seu curso continua guardado neste aparelho.{" "}
          <button type="button" onClick={() => setIndice(null)} className="min-h-11 cursor-pointer text-foreground underline underline-offset-4 hover:text-destaque">
            Tentar de novo
          </button>
        </p>
      )}

      <div className="mt-5 max-w-xl min-h-28">
        {proxima ? (
          <ProximaPartida
            recomendacao={{
              proxima,
              capitulo: `Capítulo ${capituloDaProxima + 1}`,
              faltam: curso.capitulos[capituloDaProxima].itens.filter((i) => !vistos.has(i.id) || revisao.has(i.id)).length,
            }}
            comecou={a.vistos > 0}
            principal
          />
        ) : a.atual !== null && a.proxima === null ? (
          <p>Você viu todos os episódios. Falta tentar um erro seu para terminar o capítulo {a.atual + 1}.</p>
        ) : (
          a.atual === null && (
            <>
              <p className="font-display text-xl">Você terminou este curso.</p>
              <p className="mt-1 text-suave">Quando tiver partidas novas, analise de novo: dá para comparar com o diagnóstico guardado e montar o próximo.</p>
              <button type="button" onClick={aoAnalisarDeNovo} className={`${PRIMARIO} mt-4 cursor-pointer`}>
                Analisar de novo
              </button>
            </>
          )
        )}
      </div>

      <h3 className="mt-8 font-display text-xl">Seu plano, um capítulo por vez</h3>
      <p className="mt-2 max-w-2xl text-suave">Cada capítulo acaba quando você marca os episódios como vistos e tenta o erro. Faça no seu ritmo.</p>
      <ol className="mt-3 border-t border-borda">
        {curso.capitulos.map((c, n) => (
          <li key={n} className="border-b border-borda">
            <details className="group/recolhido" open={n >= inicial.capitulo && n <= (a.atual ?? inicial.capitulo)}>
              <summary className="linha-clicavel flex min-h-13 cursor-pointer items-center justify-between gap-x-4 py-2">
                <span>
                  Capítulo {n + 1} de {curso.capitulos.length}
                  <span className="block font-meta text-[13px] text-suave">{tamanho(c)}</span>
                </span>
                <span className="flex items-center gap-x-3 font-meta text-[13px] text-suave">
                  {a.prontos[n] ? <span className="text-destaque">✓ Terminado</span> : n === a.atual && "Agora"}
                  <Peao />
                </span>
              </summary>
              <div className="pb-5">
                {indice === null && <p className="font-meta text-sm text-suave">Carregando…</p>}
                {c.itens.map((i) => {
                  const item = doId?.get(i.id);
                  return (
                    item && (
                      <div key={i.id} data-item-do-curso={i.id} className="mt-4">
                        <p>{i.motivo}</p>
                        {i.licao && <p className="mt-1 max-w-2xl text-sm text-suave">Uma das lições do episódio: {i.licao}</p>}
                        <ListaDeItens itens={[item]} />
                      </div>
                    )
                  );
                })}
                {c.erro && erros.some((e) => e.id === c.erro) && (
                  <button type="button" onClick={() => tentar(c.erro!)} className={NOTA}>
                    {(erros.find((e) => e.id === c.erro)?.tentado ?? 0) >= curso.em ? "✓ Erro tentado: ver de novo" : "Tentar de novo um erro seu"} ↓
                  </button>
                )}
              </div>
            </details>
          </li>
        ))}
      </ol>
      {curso.depois.length > 0 && (
        <p className="mt-4 max-w-2xl text-sm text-suave">Ficou para depois, para o curso ter fim: {curso.depois.join("; ")}.</p>
      )}

      <ReverErros erros={erros} indice={doId && [...doId.values()]} escolhido={escolhido} aoEscolher={setEscolhido} titulo={tituloDoErro} />
      {guardada && "antes" in guardada && <AntesEDepois comparacao={guardada} />}

      <h3 className="mt-10 font-display text-xl">Guardado neste aparelho</h3>
      <p className="mt-2 max-w-2xl wrap-anywhere text-suave">
        O nome {meu.nome}, o resumo das partidas analisadas, este curso e {plural(erros.length, "posição de erro", "posições de erro")}. Nada disso vai para o Guia.
      </p>
      <div className="flex flex-wrap items-center gap-x-6">
        <button type="button" onClick={aoAnalisarDeNovo} className={NOTA}>
          Analisar de novo
        </button>
        {!apagando && (
          <button type="button" onClick={() => setApagando(true)} className={NOTA}>
            Apagar tudo deste aparelho
          </button>
        )}
      </div>
      {apagando && (
        <div role="group" aria-label="Apagar tudo deste aparelho" className="max-w-2xl text-sm">
          <p>Apagar o nome, os diagnósticos, o curso e os erros? Não dá para desfazer. Os episódios marcados como vistos e a fila de revisão são do site todo e continuam.</p>
          <button type="button" autoFocus onClick={aoApagar} className="mr-6 min-h-11 cursor-pointer text-derrota underline underline-offset-4">
            Sim, apagar tudo
          </button>
          <button type="button" onClick={() => setApagando(false)} className="min-h-11 cursor-pointer underline underline-offset-4">
            Cancelar
          </button>
        </div>
      )}
    </section>
  );
}
