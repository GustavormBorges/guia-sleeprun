"use client";

import { useState } from "react";
import { renderSVG } from "uqr";
import {
  codificarProgresso,
  decodificarProgresso,
} from "@/lib/codigoDeProgresso";
import { idsEmOrdem, partidasDosVideos, trazerVistos } from "@/lib/vistos";
import { ProgressoDaTemporada } from "./ProgressoDaTemporada";
import { useOrdemDosVideos, useVistos } from "./useVistos";

const BASE = process.env.NEXT_PUBLIC_BASE_PATH ?? "";
const BOTAO =
  "inline-flex h-11 items-center px-5 font-meta text-sm transition-colors";

/** O código que veio no endereço; um link cortado no meio de um "%" fica como está, sem derrubar a página. */
function codigoDoEndereco(): string {
  const texto = window.location.hash.slice(1);
  try {
    return decodeURIComponent(texto);
  } catch {
    return texto;
  }
}

/** Progresso por temporada, código e QR para levar a outro aparelho, e o campo para trazer de outro. */
export function PainelDeProgresso() {
  const ordem = useOrdemDosVideos();
  const vistos = useVistos();
  // Quem abre o link do QR chega com o código no endereço (#1ABC-…): já vem no campo. O campo só
  // aparece depois que a lista de vídeos carrega, então ler o endereço aqui não diverge do HTML estático.
  const [digitado, setDigitado] = useState(() =>
    typeof window === "undefined" ? "" : codigoDoEndereco(),
  );
  const [chegouComCodigo] = useState(
    () => typeof window !== "undefined" && window.location.hash.length > 1,
  );
  const [aviso, setAviso] = useState("");
  const [copiado, setCopiado] = useState(false);
  const [apagando, setApagando] = useState(false);

  if (!ordem)
    return <p className="mt-12 font-meta text-sm text-suave">Carregando…</p>;

  const ids = idsEmOrdem(ordem);
  const codigo = codificarProgresso(ids.map((id) => vistos.has(id)));
  const link =
    typeof window === "undefined"
      ? ""
      : `${window.location.origin}${BASE}/progresso/#${codigo}`;
  const total = ids.filter((id) => vistos.has(id)).length;
  const lido = digitado.trim()
    ? decodificarProgresso(digitado, ids.length)
    : null;
  // Código antigo (versão 1): conta vídeos inteiros.
  // Vídeo que só tem partidas novas não existia quando esses códigos foram gerados.
  const videos = ordem.temporadas.flatMap((t) => t.videos.filter((v) => !v[3].every((id) => ordem.novas?.includes(id))).map((v) => v[0]));
  const antigo =
    !lido && digitado.trim()
      ? decodificarProgresso(digitado, videos.length, "1")
      : null;
  const valido = lido !== null || antigo !== null;
  const vindos = lido
    ? ids.filter((_, i) => lido[i])
    : antigo
      ? partidasDosVideos(ordem, new Set(videos.filter((_, i) => antigo[i])))
      : [];

  const aplicar = (modo: "juntar" | "substituir") => {
    if (!valido) return;
    trazerVistos(vindos, modo);
    setAviso(
      modo === "juntar"
        ? `Pronto: ${vindos.length} partidas somadas às daqui.`
        : `Pronto: agora valem as ${vindos.length} partidas do código.`,
    );
    setDigitado("");
    history.replaceState(null, "", window.location.pathname);
  };

  const trazer = (
    <section aria-labelledby="trazer" className="cartao p-5">
      <h2 id="trazer" className="font-display text-2xl">
        Trazer de outro aparelho
      </h2>
      <label
        htmlFor="codigo"
        className="mt-4 block font-meta text-xs text-suave"
      >
        Código do outro aparelho
      </label>
      <input
        id="codigo"
        value={digitado}
        onChange={(e) => {
          setDigitado(e.target.value);
          setAviso("");
        }}
        placeholder="1ABC-DEF2"
        autoComplete="off"
        spellCheck={false}
        className="mt-1 w-full rounded-sm border border-suave/60 bg-card px-3 py-2 font-meta text-lg uppercase placeholder:text-suave"
      />
      {digitado.trim() !== "" && (
        <p className="mt-2 text-sm" aria-live="polite">
          {valido
            ? `Esse código traz ${vindos.length} partidas vistas.`
            : "Esse código não é válido. Confira as letras e os números."}
        </p>
      )}
      <div className="mt-4 flex flex-wrap gap-3">
        <button
          type="button"
          disabled={!valido}
          onClick={() => aplicar("juntar")}
          className={`${BOTAO} bg-destaque font-semibold text-sobre-destaque disabled:border disabled:border-borda disabled:bg-transparent disabled:text-suave`}
        >
          Juntar com os daqui
        </button>
        <button
          type="button"
          disabled={!valido}
          onClick={() => aplicar("substituir")}
          className={`${BOTAO} border border-suave/60 hover:border-suave disabled:border-borda disabled:text-suave`}
        >
          Trocar pelos do código
        </button>
      </div>
      {aviso && (
        <p className="mt-3 text-sm text-destaque" role="status">
          {aviso}
        </p>
      )}
    </section>
  );

  return (
    <>
      {/* Quem chegou pelo QR ou pelo link vê primeiro o que fazer com o código. */}
      {chegouComCodigo && <div className="mt-12 max-w-2xl">{trazer}</div>}
      <div className="mt-12 grid gap-12 lg:grid-cols-2">
        <section aria-labelledby="por-temporada">
          <h2 id="por-temporada" className="font-display text-3xl">
            {total} de {ids.length} partidas
          </h2>
          <div className="mt-6 space-y-5">
            {ordem.temporadas.map((t) => (
              <ProgressoDaTemporada
                key={t.n}
                temporada={t.n}
                rotulo={`Temporada ${t.n}`}
              />
            ))}
          </div>
        </section>

        <div className="space-y-10">
          <section aria-labelledby="levar" className="cartao p-5">
            <h2 id="levar" className="font-display text-2xl">
              Levar para outro aparelho
            </h2>
            <div className="mt-4 flex flex-wrap items-center gap-5">
              {link && (
                <div
                  className="size-36 shrink-0 bg-foreground p-2 text-background [&_svg]:size-full"
                  role="img"
                  aria-label="QR code com o link do seu progresso"
                  // SVG gerado aqui mesmo a partir do link (só letras, números e símbolos do código).
                  dangerouslySetInnerHTML={{
                    __html: renderSVG(link, {
                      whiteColor: "#f3eedf",
                      blackColor: "#0b1b32",
                    }),
                  }}
                />
              )}
              <div className="min-w-0">
                <p className="font-meta text-xs text-suave">
                  Seu código
                </p>
                <p className="mt-1 font-meta text-2xl break-all text-destaque">
                  {codigo}
                </p>
                <p className="mt-2 text-sm text-suave">
                  Aponte a câmera do outro aparelho para o QR, ou digite o
                  código lá nesta página.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    navigator.clipboard.writeText(link).then(
                      () => setCopiado(true),
                      () => setCopiado(false),
                    );
                  }}
                  className={`${BOTAO} mt-3 border border-borda hover:border-suave`}
                >
                  {copiado ? "Link copiado ✓" : "Copiar link"}
                </button>
              </div>
            </div>
          </section>

          {!chegouComCodigo && trazer}

          {total > 0 && (
            <p className="text-sm text-suave">
              {apagando ? (
                <>
                  Apagar as {total} partidas marcadas neste navegador?{" "}
                  <button
                    type="button"
                    onClick={() => {
                      trazerVistos([], "substituir");
                      setApagando(false);
                    }}
                    className="min-h-11 text-derrota underline"
                  >
                    Sim, apagar
                  </button>{" "}
                  ·{" "}
                  <button
                    type="button"
                    onClick={() => setApagando(false)}
                    className="min-h-11 underline"
                  >
                    Cancelar
                  </button>
                </>
              ) : (
                <button
                  type="button"
                  onClick={() => setApagando(true)}
                  className="min-h-11 underline hover:text-foreground"
                >
                  Apagar meu progresso
                </button>
              )}
            </p>
          )}
        </div>
      </div>
    </>
  );
}
