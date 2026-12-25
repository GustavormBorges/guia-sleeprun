"use client";

import { useSearchParams } from "next/navigation";
import { useMemo, useState } from "react";
import {
  chaveData,
  combinaTodas,
  contarPorCor,
  corDoEndereco,
  normalizar,
  passaNosFiltros,
  type CorCurta,
  type Filtros,
} from "@/lib/busca";
import { foraDaContagem, reconhecerAbertura } from "@/lib/buscaPorAbertura";
import type { ItemDaBusca } from "@/lib/indice";
import { FAMILIA_DIVIDIDA } from "@/lib/linksAntigos";
import { plural } from "@/lib/placar";
import { lancesEmPortugues } from "@/lib/traduzirAbertura";
import { CaminhoDaBusca, nomeDaAbertura } from "./CaminhoDaBusca";
import {
  Campo,
  ESTILO_CONTROLE,
  SeletorDeOrdem,
  sentidoPadrao,
  type Ordem,
  type Sentido,
} from "./Controles";
import { ForaDaContagem } from "./ForaDaContagem";
import { ListaDeVideos } from "./ListaDeVideos";
import { SeletorDeCor } from "./SeletorDeCor";
import { useFiltrosNaUrl } from "./useFiltrosNaUrl";
import { useVoltarDaCor } from "./useVoltarDaCor";
import { Peao } from "./Peao";
import { AvisoDaFamiliaDividida } from "./VariacaoQueMudou";

type Familia = { slug: string; nome: string };

type Props = {
  itens: ItemDaBusca[];
  familias: Familia[];
  /** Na página de uma família, o filtro de família não faz sentido. */
  ocultarFamilia?: boolean;
  /** Na página de uma família: a variação escolhida na tabela (vai para o endereço como `v`). */
  variacoes?: Array<{ id: string; nome: string }>;
  variacao?: string;
  /** O sistema escolhido na tabela: os itens já vêm filtrados, aqui só fica no endereço. */
  sistema?: string;
  aoMudarVariacao?: (id: string) => void;
};

const POR_PAGINA = 20; // vídeos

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
  ocultarFamilia = false,
  variacoes = [],
  variacao = "",
  sistema = "",
  aoMudarVariacao = () => {},
}: Props) {
  const params = useSearchParams();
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
    n: limite > POR_PAGINA ? String(limite) : "",
  });

  const nomeDaFamilia = useMemo(() => new Map(familias.map((f) => [f.slug, f.nome])), [familias]);

  const reconhecida = useMemo(() => reconhecerAbertura(q, itens), [q, itens]);
  const abertura = textoLivre ? undefined : reconhecida;

  const { filtrados, fora, porCor } = useMemo(() => {
    const termo = normalizar(q.trim());
    const filtros: Filtros = { temporada, familia, variacao, resultado, cor };
    const filtrar = (lista: ItemDaBusca[]) =>
      lista
        .filter((i) => passaNosFiltros(i, filtros))
        .sort((a, b) => (sentido === "crescente" ? 1 : -1) * ORDENS[ordem](a, b));
    if (abertura) {
      const { nome, titulo, adversario } = foraDaContagem(q, abertura, itens);
      return {
        filtrados: filtrar(abertura.itens),
        porCor: contarPorCor(abertura.itens, filtros),
        fora: { nome: filtrar(nome), titulo: filtrar(titulo), adversario: filtrar(adversario) },
      };
    }
    const comTexto = (i: ItemDaBusca) =>
      !termo || combinaTodas(`${i.a} ${i.ao} ${i.v} ${i.ti} ${nomeDaFamilia.get(i.f) ?? ""}`, termo);
    const comTermo = itens.filter(comTexto);
    return { filtrados: filtrar(comTermo), porCor: contarPorCor(comTermo, filtros), fora: undefined };
  }, [itens, q, abertura, temporada, familia, variacao, resultado, cor, ordem, sentido, nomeDaFamilia]);

  const nomeDaVariacao = variacoes.find((x) => x.id === variacao)?.nome;
  // A troca de variação ou sistema vem da tabela, fora deste componente: volta à primeira página da lista.
  const recorte = `${sistema}/${variacao}`;
  const [recorteAnterior, setRecorteAnterior] = useState(recorte);
  if (recorte !== recorteAnterior) {
    setRecorteAnterior(recorte);
    setLimite(POR_PAGINA);
  }

  const v = filtrados.filter((i) => i.r === "v").length;
  const d = filtrados.filter((i) => i.r === "d").length;
  const e = filtrados.filter((i) => i.r === "e").length;
  const comResultado = v + d + e;
  const aproveitamento = comResultado ? Math.round(((v + e / 2) / comResultado) * 100) : null;

  // Quantos filtros do painel fogem do padrão (a busca por texto e a cor ficam sempre à vista).
  const filtrosAtivos =
    [temporada, ocultarFamilia ? "" : familia, resultado].filter(Boolean).length +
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

  function limparFiltros() {
    setTemporada("");
    setFamilia("");
    setResultado("");
    escolherCor("");
    setLimite(POR_PAGINA);
    if (variacao) aoMudarVariacao("");
  }

  const comFiltro = Boolean(temporada || familia || resultado || cor || variacao);

  return (
    <section aria-label="Busca de partidas">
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
          className={`shrink-0 rounded-sm border px-4 py-2 font-mono text-sm transition-colors ${
            filtrosAbertos || filtrosAtivos > 0 ? "border-destaque text-destaque" : "border-borda hover:border-suave"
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
        {!ocultarFamilia && (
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
              className="rounded-sm px-2 leading-6 hover:bg-destaque/15"
            >
              ×
            </button>
          </span>
        </p>
      )}

      {q.trim() && (
        <CaminhoDaBusca
          busca={q}
          itens={itens}
          reconhecida={reconhecida}
          textoLivre={textoLivre}
          familiaDaPagina={ocultarFamilia ? familias[0].slug : undefined}
          aoMudarModo={mudar(setTextoLivre)}
          aoBuscar={buscar}
          aoVerVariacao={aoMudarVariacao}
        />
      )}

      <SeletorDeCor cor={cor} contagem={porCor} aoMudar={escolherCor} />

      <p className="mt-5 font-mono text-xs text-suave" aria-live="polite">
        <strong className="text-foreground">{filtrados.length}</strong>
        {abertura && comFiltro && ` de ${abertura.itens.length}`}{" "}
        {(abertura && comFiltro ? abertura.itens.length : filtrados.length) === 1 ? "partida" : "partidas"}
        {aproveitamento !== null && (
          <>
            {" "}
            · <span className="text-vitoria">{plural(v, "vitória", "vitórias")}</span> ·{" "}
            <span className="text-empate">{plural(e, "empate", "empates")}</span> ·{" "}
            <span className="text-derrota">{plural(d, "derrota", "derrotas")}</span> · aproveitamento de{" "}
            <strong className="text-foreground">{aproveitamento}%</strong>
          </>
        )}
      </p>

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
        <ListaDeVideos itens={filtrados} limite={limite} aoMostrarMais={() => setLimite((l) => l + POR_PAGINA)} />
      )}
    </section>
  );
}
