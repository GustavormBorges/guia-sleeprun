"use client";

import { useSearchParams } from "next/navigation";
import { useMemo, useState } from "react";
import {
  chaveData,
  contarPorCor,
  corDoEndereco,
  idDaVariacao,
  normalizar,
  passaNosFiltros,
  type CorCurta,
  type Filtros,
} from "@/lib/busca";
import { buscarPartidas } from "@/lib/buscaPorAbertura";
import { guardarEstudo } from "@/lib/estudo";
import type { ItemDaBusca } from "@/lib/indice";
import { FAMILIA_DIVIDIDA } from "@/lib/linksAntigos";
import { lancesEmPortugues } from "@/lib/traduzirAbertura";
import { POR_PAGINA, videosDosItens } from "@/lib/videosDaLista";
import { chaveDaPartida } from "@/lib/vistos";
import { CaminhoDaBusca, nomeDaAbertura } from "./CaminhoDaBusca";
import {
  Campo, focarNaBusca,
  ESTILO_CONTROLE,
  SeletorDeOrdem,
  sentidoPadrao,
  type Ordem,
  type Sentido,
} from "./Controles";
import { ContagemDaLista } from "./ContagemDaLista";
import { ForaDaContagem } from "./ForaDaContagem";
import { ListaDeVideos } from "./ListaDeVideos";
import { ProgressoDoEstudo } from "./ProgressoDoEstudo";
import { SeletorDeCor } from "./SeletorDeCor";
import { useFiltrosNaUrl } from "./useFiltrosNaUrl";
import { useVistos } from "./useVistos";
import { useVoltarDaCor } from "./useVoltarDaCor";
import { Peao } from "./Peao";
import { AvisoDaFamiliaDividida } from "./VariacaoQueMudou";

type Familia = { slug: string; nome: string };

type Props = {
  itens: ItemDaBusca[];
  familias: Familia[];
  /** Na página de uma família: o nome do que está sendo estudado (família, sistema ou variação). Some o filtro de família. */
  estudo?: string;
  /** Na página de uma família: a variação escolhida na tabela (vai para o endereço como `v`). */
  variacoes?: Array<{ id: string; nome: string }>;
  variacao?: string;
  /** O sistema escolhido na tabela: os itens já vêm filtrados, aqui só fica no endereço. */
  sistema?: string;
  aoMudarVariacao?: (id: string) => void;
};

/** O valor do endereço, se for uma das opções válidas; senão vazio (filtro desligado). */
function escolha(valor: string | null, validos: string[]): string {
  return valor !== null && validos.includes(valor) ? valor : "";
}

/** Comparadores em ordem crescente; o sentido decrescente inverte o sinal. */
const ORDENS: Record<Ordem, (a: ItemDaBusca, b: ItemDaBusca) => number> = {
  data: (a, b) => chaveData(a.d) - chaveData(b.d) || a.t - b.t || a.e - b.e,
  rating: (a, b) => (a.rk ?? 0) - (b.rk ?? 0),
  precisao: (a, b) => (a.pk ?? 0) - (b.pk ?? 0),
};

export function BuscaGeral({
  itens,
  familias,
  estudo,
  variacoes = [],
  variacao = "",
  sistema = "",
  aoMudarVariacao = () => {},
}: Props) {
  const params = useSearchParams();
  const vistos = useVistos();
  const [soNaoVistas, setSoNaoVistas] = useState(estudo !== undefined && params.get("nv") === "1");
  const [q, setQ] = useState(params.get("q") ?? "");
  const [temporada, setTemporada] = useState(() => escolha(params.get("t"), ["1", "2", "3", "4", "5", "6", "7"]));
  const [familia, setFamilia] = useState(() => escolha(params.get("f"), familias.map((f) => f.slug)));
  const [familiaDividida] = useState(params.get("f") === FAMILIA_DIVIDIDA);
  const [resultado, setResultado] = useState(() => escolha(params.get("r"), ["v", "e", "d"]));
  const [cor, setCor] = useState(() => corDoEndereco(params));
  const [ordem, setOrdem] = useState<Ordem>(() => (escolha(params.get("o"), ["rating", "precisao"]) || "data") as Ordem);
  const [sentido, setSentido] = useState<Sentido>(
    () => (escolha(params.get("s"), ["crescente", "decrescente"]) || sentidoPadrao(ordem)) as Sentido,
  );
  // "Buscar como texto livre", mesmo quando o termo é uma abertura; volta ao automático num termo novo.
  const [textoLivre, setTextoLivre] = useState(params.get("modo") === "texto");
  const [filtrosAbertos, setFiltrosAbertos] = useState(false);
  const [limite, setLimite] = useState(() => {
    const n = Number(params.get("n"));
    return Number.isInteger(n) && n > POR_PAGINA ? Math.min(n, 5000) : POR_PAGINA;
  });

  useFiltrosNaUrl({
    q,
    modo: q.trim() && textoLivre ? "texto" : "",
    t: temporada,
    f: familia,
    v: variacao,
    sistema,
    r: resultado,
    c: cor,
    o: ordem === "data" ? "" : ordem,
    s: sentido === sentidoPadrao(ordem) ? "" : sentido,
    nv: soNaoVistas ? "1" : "",
    n: limite > POR_PAGINA ? String(limite) : "",
  });

  const busca = useMemo(() => buscarPartidas(q, itens, textoLivre), [q, itens, textoLivre]);
  const { reconhecida, abertura } = busca;

  const { filtrados, fora, porCor, doEstudo } = useMemo(() => {
    const filtros: Filtros = { temporada, familia, variacao, resultado, cor };
    const ordenar = (lista: ItemDaBusca[]) => lista.sort((a, b) => (sentido === "crescente" ? 1 : -1) * ORDENS[ordem](a, b));
    const naoVista = (i: ItemDaBusca) => !soNaoVistas || !vistos.has(chaveDaPartida(i.lp));
    const filtrar = (lista: ItemDaBusca[]) => ordenar(lista.filter((i) => passaNosFiltros(i, filtros) && naoVista(i)));
    return {
      filtrados: filtrar(busca.itens),
      porCor: contarPorCor(busca.itens.filter(naoVista), filtros),
      // O estudo é o recorte e a cor: temporada, resultado e texto só mudam a lista.
      doEstudo: ordenar(itens.filter((i) => !i.sv && passaNosFiltros(i, { temporada: "", familia: "", variacao, resultado: "", cor }))),
      fora: busca.fora && {
        nome: filtrar(busca.fora.nome),
        titulo: filtrar(busca.fora.titulo),
        adversario: filtrar(busca.fora.adversario),
      },
    };
  }, [busca, itens, temporada, familia, variacao, resultado, cor, ordem, sentido, soNaoVistas, vistos]);

  const nomeDaVariacao = variacoes.find((x) => x.id === variacao)?.nome;
  // A troca de variação ou sistema vem da tabela, fora deste componente: volta à primeira página da lista.
  const recorte = `${sistema}/${variacao}`;
  const [recorteAnterior, setRecorteAnterior] = useState(recorte);
  if (recorte !== recorteAnterior) {
    setRecorteAnterior(recorte);
    setLimite(POR_PAGINA);
  }

  // Quantos filtros do painel fogem do padrão (a busca por texto e a cor ficam sempre à vista).
  const filtrosAtivos =
    [temporada, estudo ? "" : familia, resultado].filter(Boolean).length +
    (ordem !== "data" ? 1 : 0) +
    (sentido !== sentidoPadrao(ordem) ? 1 : 0);

  function mudar<T>(definir: (valor: T) => void) {
    return (valor: T) => {
      definir(valor);
      setLimite(POR_PAGINA);
    };
  }

  const marcarNoHistorico = useVoltarDaCor(mudar(setCor));
  function escolherCor(nova: CorCurta | "") {
    if (nova === cor) return;
    marcarNoHistorico();
    mudar(setCor)(nova);
  }

  function buscar(termo: string) {
    setTextoLivre(false);
    mudar(setQ)(termo);
  }

  // O recorte do estudo no endereço, sem os filtros que só mudam a lista.
  const parametros = new URLSearchParams(Object.entries({ v: variacao, sistema, c: cor }).filter(([, valor]) => valor));
  const enderecoDoRecorte = parametros.size > 0 ? `?${parametros}` : "";

  /** Abrir um vídeo ou marcar uma partida diz à home o que a pessoa está estudando. */
  function lembrarEstudo(alvo: EventTarget) {
    if (!estudo || !(alvo instanceof Element) || !alvo.closest("[data-estudo]")) return;
    const href = `/aberturas/${familias[0].slug}/${enderecoDoRecorte}`;
    guardarEstudo({ href, nome: estudo, cor, partidas: doEstudo.map((i) => chaveDaPartida(i.lp)) });
  }

  function limparFiltros() {
    focarNaBusca();
    setSoNaoVistas(false);
    setTemporada("");
    setFamilia("");
    setResultado("");
    escolherCor("");
    setLimite(POR_PAGINA);
    if (variacao) aoMudarVariacao("");
  }

  const comFiltro = Boolean(temporada || familia || resultado || cor || variacao || soNaoVistas);

  return (
    <section aria-label="Busca de partidas" onClick={(ev) => lembrarEstudo(ev.target)}>
      <div className="flex items-end gap-2">
        <div className="min-w-0 flex-1">
          <Campo rotulo="Buscar uma partida">
            <input
              type="search"
              value={q}
              onChange={(ev) => buscar(ev.target.value)}
              placeholder="Ex.: Siciliana, Ruy Lopez"
              className={ESTILO_CONTROLE}
            />
          </Campo>
        </div>
        <button
          type="button"
          onClick={() => setFiltrosAbertos((a) => !a)}
          aria-expanded={filtrosAbertos}
          aria-controls="filtros-busca"
          className={`min-h-11 shrink-0 rounded-sm border px-4 py-2 font-mono text-sm transition-colors ${
            filtrosAbertos || filtrosAtivos > 0 ? "border-destaque text-destaque" : "border-suave/60 hover:border-suave"
          }`}
        >
          Filtros{filtrosAtivos > 0 && ` (${filtrosAtivos})`} <Peao emPe={filtrosAbertos} />
        </button>
      </div>
      <div id="filtros-busca" hidden={!filtrosAbertos} className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
        <Campo rotulo="Temporada">
          <select
            value={temporada}
            onChange={(ev) => mudar(setTemporada)(ev.target.value)}
            className={ESTILO_CONTROLE}
          >
            <option value="">Todas</option>
            {[1, 2, 3, 4, 5, 6, 7].map((n) => (
              <option key={n} value={n}>
                Temporada {n}
              </option>
            ))}
          </select>
        </Campo>
        {!estudo && (
          <Campo rotulo="Família de abertura">
            <select
              value={familia}
              onChange={(ev) => mudar(setFamilia)(ev.target.value)}
              className={ESTILO_CONTROLE}
            >
              <option value="">Todas</option>
              {familias.map((f) => (
                <option key={f.slug} value={f.slug}>
                  {f.nome}
                </option>
              ))}
            </select>
          </Campo>
        )}
        <Campo rotulo="Resultado do Krikor">
          <select
            value={resultado}
            onChange={(ev) => mudar(setResultado)(ev.target.value)}
            className={ESTILO_CONTROLE}
          >
            <option value="">Todos</option>
            <option value="v">Vitórias</option>
            <option value="e">Empates</option>
            <option value="d">Derrotas</option>
          </select>
        </Campo>
        <SeletorDeOrdem
          ordem={ordem}
          sentido={sentido}
          rotuloDaData="Data"
          aoMudarOrdem={(o) => {
            mudar(setOrdem)(o);
            setSentido(sentidoPadrao(o));
          }}
          aoMudarSentido={mudar(setSentido)}
        />
      </div>

      {familiaDividida && <AvisoDaFamiliaDividida />}

      {nomeDaVariacao && (
        <p className="mt-5">
          <span className="inline-flex items-center gap-2 rounded-sm border border-destaque py-1 pr-1 pl-3 text-sm">
            Variação: {lancesEmPortugues(nomeDaVariacao)}
            <button
              type="button"
              onClick={() => aoMudarVariacao("")}
              aria-label={`Limpar o filtro de variação (${nomeDaVariacao})`}
              className="-my-1 inline-flex size-11 items-center justify-center rounded-sm hover:bg-destaque/15"
            >
              ×
            </button>
          </span>
        </p>
      )}

      {normalizar(q) && (
        <CaminhoDaBusca
          busca={q}
          itens={itens}
          reconhecida={reconhecida}
          textoLivre={textoLivre}
          familiaDaPagina={estudo ? familias[0].slug : undefined}
          aoMudarModo={mudar(setTextoLivre)}
          aoBuscar={buscar}
          aoVerVariacao={aoMudarVariacao}
        />
      )}

      <SeletorDeCor cor={cor} contagem={porCor} aoMudar={escolherCor} />
      {estudo && (
        <ProgressoDoEstudo
          nome={estudo}
          recorte={enderecoDoRecorte}
          cor={cor}
          partidas={doEstudo}
          daOutraCor={cor ? itens.filter((i) => !i.sv && i.c && i.c !== cor && (!variacao || idDaVariacao(i.a) === variacao)).length : 0}
          aoMudarCor={escolherCor}
          soNaoVistas={soNaoVistas}
          aoMudarNaoVistas={mudar(setSoNaoVistas)}
        />
      )}

      <ContagemDaLista itens={filtrados} total={abertura && comFiltro ? abertura.itens.length : undefined} />

      {filtrados.length === 0 && (
        <p className="mt-6 rounded-sm border border-borda p-6 text-suave">
          {abertura
            ? `Nenhuma partida de ${nomeDaAbertura(q, abertura)} ${comFiltro && abertura.itens.length > 0 ? "com esses filtros" : "nesta página"}.`
            : "Nenhuma partida com esses filtros. Tente tirar algum deles."}
          {abertura && comFiltro && abertura.itens.length > 0 && (
            <>
              {" "}
              <button type="button" onClick={limparFiltros} className="cursor-pointer text-foreground underline underline-offset-4 hover:text-destaque">
                Limpar filtros
              </button>
            </>
          )}
        </p>
      )}

      {/* A chave fecha a seção de novo quando o termo muda. */}
      {fora && <ForaDaContagem key={normalizar(q)} fora={fora} abrirSozinha={filtrados.length === 0} />}

      {filtrados.length > 0 && (
        <ListaDeVideos videos={videosDosItens(filtrados)} limite={limite} aoMostrarMais={() => setLimite((l) => l + POR_PAGINA)} />
      )}
    </section>
  );
}
