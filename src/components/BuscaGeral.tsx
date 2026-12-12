"use client";

import { useSearchParams } from "next/navigation";
import { useMemo, useState } from "react";
import { combina, normalizar } from "@/lib/busca";
import type { ItemDaBusca } from "@/lib/indice";
import { LinhaDePartida } from "./LinhaDePartida";

type Familia = { slug: string; nome: string };
type Ordem = "data" | "rating" | "precisao";

type Props = {
  itens: ItemDaBusca[];
  familias: Familia[];
  /** Na página de uma família, o filtro de família não faz sentido. */
  ocultarFamilia?: boolean;
};

const POR_PAGINA = 40;

/** "20/8/2024" → 20240820, para ordenar por data. */
function chaveData(data: string): number {
  const [d, m, a] = data.split("/").map(Number);
  return a * 10000 + m * 100 + d;
}

const ORDENS: Record<Ordem, (a: ItemDaBusca, b: ItemDaBusca) => number> = {
  data: (a, b) => chaveData(a.d) - chaveData(b.d) || a.t - b.t || a.e - b.e,
  rating: (a, b) => (b.rk ?? 0) - (a.rk ?? 0),
  precisao: (a, b) => (b.pk ?? 0) - (a.pk ?? 0),
};

function Campo({ rotulo, children }: { rotulo: string; children: React.ReactNode }) {
  return (
    <label className="block text-sm text-suave">
      {rotulo}
      <div className="mt-1 text-foreground">{children}</div>
    </label>
  );
}

const ESTILO_CONTROLE = "w-full rounded-lg border border-borda bg-card px-3 py-2";

export function BuscaGeral({ itens, familias, ocultarFamilia = false }: Props) {
  const params = useSearchParams();
  const [q, setQ] = useState(params.get("q") ?? "");
  const [temporada, setTemporada] = useState("");
  const [familia, setFamilia] = useState("");
  const [resultado, setResultado] = useState("");
  const [cor, setCor] = useState("");
  const [ordem, setOrdem] = useState<Ordem>("data");
  const [limite, setLimite] = useState(POR_PAGINA);

  const nomeDaFamilia = useMemo(() => new Map(familias.map((f) => [f.slug, f.nome])), [familias]);

  const filtrados = useMemo(() => {
    const termo = normalizar(q.trim());
    return itens
      .filter((i) => {
        if (temporada && String(i.t) !== temporada) return false;
        if (familia && i.f !== familia) return false;
        if (resultado && i.r !== resultado) return false;
        if (cor && i.c !== cor) return false;
        if (!termo) return true;
        const texto = `${i.a} ${i.v} ${i.ti} ${nomeDaFamilia.get(i.f) ?? ""}`;
        return termo.split(" ").every((palavra) => combina(texto, palavra));
      })
      .sort(ORDENS[ordem]);
  }, [itens, q, temporada, familia, resultado, cor, ordem, nomeDaFamilia]);

  const v = filtrados.filter((i) => i.r === "v").length;
  const d = filtrados.filter((i) => i.r === "d").length;
  const e = filtrados.filter((i) => i.r === "e").length;
  const comResultado = v + d + e;
  const aproveitamento = comResultado ? Math.round(((v + e / 2) / comResultado) * 100) : null;

  function mudar<T>(definir: (valor: T) => void) {
    return (valor: T) => {
      definir(valor);
      setLimite(POR_PAGINA);
    };
  }

  return (
    <section aria-label="Busca de partidas">
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-6">
        <div className="sm:col-span-2 lg:col-span-2">
          <Campo rotulo="Abertura, adversário ou título">
            <input
              type="search"
              value={q}
              onChange={(ev) => mudar(setQ)(ev.target.value)}
              placeholder="Ex.: caro-kann, Siciliana, nome do adversário"
              className={ESTILO_CONTROLE}
            />
          </Campo>
        </div>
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
        <Campo rotulo="Ordenar por">
          <select
            value={ordem}
            onChange={(ev) => mudar(setOrdem)(ev.target.value as Ordem)}
            className={ESTILO_CONTROLE}
          >
            <option value="data">Data</option>
            <option value="rating">Rating do Krikor</option>
            <option value="precisao">Precisão do Krikor</option>
          </select>
        </Campo>
      </div>

      <p className="mt-5 text-sm text-suave" aria-live="polite">
        <strong className="text-foreground">{filtrados.length}</strong> partidas
        {aproveitamento !== null && (
          <>
            {" "}
            · <span className="text-vitoria">{v} vitórias</span> ·{" "}
            <span className="text-empate">{e} empates</span> ·{" "}
            <span className="text-derrota">{d} derrotas</span> · aproveitamento de{" "}
            <strong className="text-foreground">{aproveitamento}%</strong>
          </>
        )}
      </p>

      {filtrados.length === 0 ? (
        <p className="mt-6 rounded-xl border border-borda p-6 text-suave">
          Nenhuma partida com esses filtros. Tente tirar algum deles.
        </p>
      ) : (
        <ol className="mt-4 space-y-3">
          {filtrados.slice(0, limite).map((item) => (
            <LinhaDePartida key={item.lp} item={item} />
          ))}
        </ol>
      )}

      {filtrados.length > limite && (
        <button
          type="button"
          onClick={() => setLimite((l) => l + POR_PAGINA)}
          className="mt-6 w-full rounded-xl border border-borda py-3 text-sm hover:border-destaque"
        >
          Mostrar mais ({filtrados.length - limite} restantes)
        </button>
      )}
    </section>
  );
}
