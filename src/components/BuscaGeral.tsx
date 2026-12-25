"use client";

import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { useMemo, useState } from "react";
import { chaveData, combinaTodas, idDaVariacao, normalizar } from "@/lib/busca";
import type { ItemDaBusca } from "@/lib/indice";
import { plural } from "@/lib/placar";
import { lancesEmPortugues } from "@/lib/traduzirAbertura";
import { chaveDaPartida } from "@/lib/vistos";
import { CabecalhoDoVideo } from "./CabecalhoDoVideo";
import {
  Campo,
  ESTILO_CONTROLE,
  SeletorDeOrdem,
  sentidoPadrao,
  type Ordem,
  type Sentido,
} from "./Controles";
import { hrefDoEpisodio, LinhaDaBusca } from "./LinhaDePartida";
import { useFiltrosNaUrl } from "./useFiltrosNaUrl";
import { Peao } from "./Peao";
import { useVistos } from "./useVistos";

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
  const [resultado, setResultado] = useState(() => escolha(params.get("r"), ["v", "e", "d"]));
  const [cor, setCor] = useState(() => escolha(params.get("c"), ["b", "p"]));
  const [ordem, setOrdem] = useState<Ordem>(() => (escolha(params.get("o"), ["rating", "precisao"]) || "data") as Ordem);
  const [sentido, setSentido] = useState<Sentido>(
    () => (escolha(params.get("s"), ["crescente", "decrescente"]) || sentidoPadrao(ordem)) as Sentido,
  );
  const [filtrosAbertos, setFiltrosAbertos] = useState(false);
  const [limite, setLimite] = useState(() => {
    const n = Number(params.get("n"));
    return Number.isInteger(n) && n > POR_PAGINA ? Math.min(n, 5000) : POR_PAGINA;
  });

  useFiltrosNaUrl({
    q,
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

  const filtrados = useMemo(() => {
    const termo = normalizar(q.trim());
    return itens
      .filter((i) => {
        if (temporada && String(i.t) !== temporada) return false;
        if (familia && i.f !== familia) return false;
        if (variacao && idDaVariacao(i.a) !== variacao) return false;
        if (resultado && i.r !== resultado) return false;
        if (cor && i.c !== cor) return false;
        return !termo || combinaTodas(`${i.a} ${i.ao} ${i.v} ${i.ti} ${nomeDaFamilia.get(i.f) ?? ""}`, termo);
      })
      .sort((a, b) => (sentido === "crescente" ? 1 : -1) * ORDENS[ordem](a, b));
  }, [itens, q, temporada, familia, variacao, resultado, cor, ordem, sentido, nomeDaFamilia]);

  const vistos = useVistos();
  // Um grupo por vídeo, na ordem em que a primeira partida dele aparece.
  const videos = useMemo(() => {
    const grupos = new Map<string, ItemDaBusca[]>();
    for (const i of filtrados) {
      const chave = `${i.t}-${i.e}`;
      const grupo = grupos.get(chave);
      if (grupo) grupo.push(i);
      else grupos.set(chave, [i]);
    }
    return [...grupos.entries()];
  }, [filtrados]);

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

  // Quantos filtros fogem do padrão (a busca por texto fica sempre à vista, então não conta).
  const filtrosAtivos =
    [temporada, ocultarFamilia ? "" : familia, resultado, cor].filter(Boolean).length +
    (ordem !== "data" ? 1 : 0) +
    (sentido !== sentidoPadrao(ordem) ? 1 : 0);

  function mudar<T>(definir: (valor: T) => void) {
    return (valor: T) => {
      definir(valor);
      setLimite(POR_PAGINA);
    };
  }

  return (
    <section aria-label="Busca de partidas">
      <div className="flex items-end gap-2">
        <div className="min-w-0 flex-1">
          <Campo rotulo="Buscar uma partida">
            <input
              type="search"
              value={q}
              onChange={(ev) => mudar(setQ)(ev.target.value)}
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
      <div id="filtros-busca" hidden={!filtrosAbertos} className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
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
        <Campo rotulo="Cor do Krikor">
          <select
            value={cor}
            onChange={(ev) => mudar(setCor)(ev.target.value)}
            className={ESTILO_CONTROLE}
          >
            <option value="">Qualquer</option>
            <option value="b">Brancas</option>
            <option value="p">Pretas</option>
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

      <p className="mt-5 font-mono text-xs text-suave" aria-live="polite">
        <strong className="text-foreground">{filtrados.length}</strong>{" "}
        {filtrados.length === 1 ? "partida" : "partidas"}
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

      {filtrados.length === 0 ? (
        <p className="mt-6 rounded-sm border border-borda p-6 text-suave">
          Nenhuma partida com esses filtros. Tente tirar algum deles.
        </p>
      ) : (
        <ol data-sem-revelar className="mt-4 divide-y divide-borda border-t border-borda">
          {videos.slice(0, limite).map(([chave, partidas]) => {
            const [primeira] = partidas;
            const titulo = primeira.ti || `Vídeo ${primeira.e}`;
            return (
              <li key={chave} className="py-5">
                <CabecalhoDoVideo
                  numero={primeira.fs || primeira.sv ? "—" : String(primeira.e).padStart(3, "0")}
                  digitos={3}
                  apagado={!primeira.sv && partidas.length === primeira.n && partidas.every((p) => vistos.has(chaveDaPartida(p.lp)))}
                  detalhes={
                    <>
                      <span>Temporada {primeira.t}</span>
                      <span>{primeira.d}</span>
                    </>
                  }
                >
                  <Link href={hrefDoEpisodio(primeira)} className="transition-colors hover:text-destaque hover:underline">
                    {primeira.sv ? "Partidas sem vídeo na série" : primeira.fs ? `Vídeo de outro canal · ${titulo}` : titulo}
                  </Link>
                </CabecalhoDoVideo>
                <ul className="mt-3 divide-y divide-borda/60 sm:pl-[calc(3ch+1rem)]">
                  {partidas.map((item) => (
                    <LinhaDaBusca key={item.lp} item={item} />
                  ))}
                </ul>
              </li>
            );
          })}
        </ol>
      )}

      {videos.length > limite && (
        <button
          type="button"
          onClick={() => setLimite((l) => l + POR_PAGINA)}
          className="mt-6 w-full rounded-sm border border-borda py-3 font-mono text-sm hover:border-destaque"
        >
          Mostrar mais ({videos.length - limite} vídeos restantes)
        </button>
      )}
    </section>
  );
}
