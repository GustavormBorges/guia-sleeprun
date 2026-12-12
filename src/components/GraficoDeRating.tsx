"use client";

import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState, type KeyboardEvent, type MouseEvent, type PointerEvent } from "react";
import {
  montarCurva,
  pontoMaisProximo,
  proximoPeloTeclado,
  type Area,
  type DadosDaCurva,
  type PontoDaCurva,
} from "@/lib/curva";
import { hrefDoEpisodio } from "./LinhaDePartida";

export const TEMPORADAS = ["1", "2", "3", "4", "5", "6", "7"];
const RESULTADO = { v: "Vitória", d: "Derrota", e: "Empate" } as const;
const COR_DO_RESULTADO = { v: "var(--vitoria)", d: "var(--derrota)", e: "var(--empate)" } as const;
/** Cada faixa tem uma cor (ver `--faixa-N` no CSS), com a mesma força; o nome fica escrito à esquerda. */
const OPACIDADE_DA_FAIXA = 0.14;

function onde(p: PontoDaCurva, titulos: Record<string, string>): string {
  const titulo = titulos[`${p.t}-${p.e}`];
  const base = p.fs ? `T${p.t} · vídeo de outro canal` : `T${p.t} · Ep ${p.e}`;
  return titulo ? `${base} — ${titulo}` : base;
}

function descrever(p: PontoDaCurva, titulos: Record<string, string>): string {
  const resultado = p.r ? RESULTADO[p.r] : "resultado desconhecido";
  const rival = p.ra === null ? p.v : `${p.v} (${p.ra})`;
  return `${onde(p, titulos)}. Partida ${p.o}: Krikor ${p.rk} contra ${rival}, ${resultado}. ${p.a}.`;
}

/** O gráfico: seletor de temporada, faixas, linha, pontos e o destaque da partida. */
export function GraficoDeRating({
  dados,
  temporada,
  aoEscolherTemporada,
}: {
  dados: DadosDaCurva;
  temporada: string;
  aoEscolherTemporada: (t: string) => void;
}) {
  const router = useRouter();
  const caixa = useRef<HTMLDivElement>(null);
  const svg = useRef<SVGSVGElement>(null);
  const ultimoPonteiro = useRef("mouse");
  /** Partida mostrada pelo último toque (o foco que o toque dá ao ponto não conta). */
  const tocado = useRef<number | null>(null);
  const [largura, setLargura] = useState(800);
  /** Partida mostrada no destaque (mouse, toque ou teclado). */
  const [ativo, setAtivo] = useState(0);
  /** Ponto que recebe o Tab; só o teclado e o foco o mudam, o mouse não. */
  const [foco, setFoco] = useState(0);
  const [visivel, setVisivel] = useState(false);

  useEffect(() => {
    const el = caixa.current;
    if (!el) return;
    const observador = new ResizeObserver(([e]) => setLargura(Math.round(e.contentRect.width)));
    observador.observe(el);
    return () => observador.disconnect();
  }, []);

  const pontos = useMemo(
    () => (temporada ? dados.pontos.filter((p) => String(p.t) === temporada) : dados.pontos),
    [dados.pontos, temporada],
  );
  const estreito = largura < 520;
  const area = useMemo<Area>(
    () => ({ largura, altura: largura < 520 ? 300 : 380, esquerda: 44, direita: 12, topo: 22, base: 28 }),
    [largura],
  );
  const curva = useMemo(() => montarCurva(pontos, area), [pontos, area]);
  const xs = useMemo(() => curva.pontos.map((c) => c.x), [curva]);
  const atual = Math.min(ativo, pontos.length - 1);
  const focado = Math.min(foco, pontos.length - 1);
  const raio = pontos.length > 400 ? 2.2 : estreito ? 3 : 3.5;

  function escolherTemporada(t: string) {
    aoEscolherTemporada(t);
    tocado.current = null;
    setAtivo(0);
    setFoco(0);
    setVisivel(false);
  }

  function abrir(i: number) {
    const p = pontos[i];
    if (p) router.push(hrefDoEpisodio(p));
  }

  /** Posição horizontal do evento, nas unidades do gráfico. */
  function xDoEvento(ev: MouseEvent<SVGSVGElement>): number {
    const r = ev.currentTarget.getBoundingClientRect();
    return ((ev.clientX - r.left) * largura) / r.width;
  }

  function indiceDoEvento(ev: MouseEvent<SVGSVGElement>): number {
    return pontoMaisProximo(xs, xDoEvento(ev));
  }

  /** O evento caiu a até 16px (na tela) do ponto `i`. */
  function pertoDe(ev: MouseEvent<SVGSVGElement>, i: number, soHorizontal = false): boolean {
    const r = ev.currentTarget.getBoundingClientRect();
    const escala = r.width / largura;
    const dx = (xDoEvento(ev) - xs[i]) * escala;
    const dy = soHorizontal ? 0 : ev.clientY - r.top - curva.pontos[i].y * escala;
    return Math.hypot(dx, dy) <= 16;
  }

  /** Um ponto tem o foco do teclado: o mouse não mexe no destaque, para o Enter abrir o ponto focado. */
  const tecladoNoGrafico = () => document.activeElement instanceof SVGCircleElement && svg.current?.contains(document.activeElement);

  function mover(ev: PointerEvent<SVGSVGElement>) {
    if (ev.pointerType === "touch" || tecladoNoGrafico()) return;
    setAtivo(indiceDoEvento(ev));
    setVisivel(true);
  }

  /**
   * No toque, o primeiro toque mostra a partida e o segundo abre o episódio. Com centenas de
   * pontos o dedo não acerta o mesmo de novo: um toque perto (16px) da partida mostrada já abre.
   */
  function clicar(ev: MouseEvent<SVGSVGElement>) {
    const i = indiceDoEvento(ev);
    if (ultimoPonteiro.current !== "touch") {
      if (pertoDe(ev, i)) abrir(i); // clique nas margens ou longe da linha não navega
      return;
    }
    const anterior = tocado.current;
    if (anterior !== null && pertoDe(ev, anterior, true)) return abrir(anterior);
    tocado.current = i;
    setAtivo(i);
    setVisivel(true);
  }

  function teclar(ev: KeyboardEvent<SVGSVGElement>) {
    if (ev.key === "Enter") return abrir(focado);
    if (ev.key === "Escape") return setVisivel(false);
    const destino = proximoPeloTeclado(ev.key, focado, pontos.length);
    if (destino === null) return;
    ev.preventDefault();
    setFoco(destino);
    svg.current?.querySelector<SVGCircleElement>(`[data-i="${destino}"]`)?.focus();
  }

  /** Foco num ponto (teclado ou toque): ele vira o destaque e o ponto do Tab. */
  function focar(ev: { target: EventTarget }) {
    const i = (ev.target as Element).getAttribute("data-i");
    if (i === null) return;
    setAtivo(Number(i));
    setFoco(Number(i));
    setVisivel(true);
  }

  // Os pontos só mudam com a temporada, o tamanho ou o foco do teclado; passar o mouse não os redesenha.
  const circulos = useMemo(
    () =>
      pontos.map((ponto, i) => (
        <circle
          key={`${ponto.t}-${ponto.o}`}
          data-i={i}
          cx={curva.pontos[i].x}
          cy={curva.pontos[i].y}
          r={raio}
          fill={ponto.r ? COR_DO_RESULTADO[ponto.r] : "var(--suave)"}
          strokeWidth="2"
          tabIndex={i === focado ? 0 : -1}
          role="link"
          aria-label={descrever(ponto, dados.titulos)}
          className="cursor-pointer outline-none focus-visible:stroke-destaque"
        />
      )),
    [pontos, curva, raio, focado, dados.titulos],
  );

  const p = pontos[atual];
  const c = curva.pontos[atual];
  const lado = c && c.x < largura * 0.3 ? "0%" : c && c.x > largura * 0.7 ? "-100%" : "-50%";
  const ratings = pontos.map((x) => x.rk);

  return (
    <div>
      <div className="flex flex-wrap gap-2" role="group" aria-label="Temporada">
        {["", ...TEMPORADAS].map((t) => (
          <button
            key={t || "todas"}
            type="button"
            aria-pressed={temporada === t}
            onClick={() => escolherTemporada(t)}
            className={`min-w-11 cursor-pointer rounded-full border px-3 py-1.5 text-sm ${
              temporada === t
                ? "border-destaque bg-destaque text-sobre-destaque"
                : "border-borda hover:border-destaque"
            }`}
          >
            {t ? `T${t}` : "Todas"}
          </button>
        ))}
      </div>
      <p className="mt-3 text-sm text-suave" aria-live="polite">
        {pontos.length} partidas
        {ratings.length > 0 && ` · rating de ${Math.min(...ratings)} a ${Math.max(...ratings)}`}
        {" · "}
        <span className="hidden sm:inline">passe o mouse ou use as setas; clique para abrir o episódio</span>
        <span className="sm:hidden">toque num ponto; toque de novo para abrir o episódio</span>
      </p>

      <div ref={caixa} className="relative mt-3 w-full">
        <svg
          ref={svg}
          viewBox={`0 0 ${largura} ${area.altura}`}
          className="block h-auto w-full touch-manipulation select-none"
          role="group"
          aria-label={`Curva de rating do Krikor${temporada ? ` na temporada ${temporada}` : " nas 7 temporadas"}, uma partida por ponto`}
          onPointerDown={(ev) => (ultimoPonteiro.current = ev.pointerType)}
          onPointerMove={mover}
          onPointerLeave={(ev) => ev.pointerType !== "touch" && !tecladoNoGrafico() && setVisivel(false)}
          onClick={clicar}
          onKeyDown={teclar}
          onFocus={focar}
          onBlur={() => setVisivel(false)}
        >
          {curva.faixas.map((f) => (
            <g key={f.id}>
              <rect
                x={area.esquerda}
                y={f.y}
                width={largura - area.esquerda - area.direita}
                height={f.altura}
                fill={`var(--faixa-${f.nivel + 1})`}
                fillOpacity={OPACIDADE_DA_FAIXA}
              />
              <rect
                x={area.esquerda}
                y={f.y}
                width={3}
                height={f.altura}
                fill={`var(--faixa-${f.nivel + 1})`}
                fillOpacity={0.85}
              />
              {f.altura > 18 && (
                <text x={area.esquerda + 10} y={f.y + 14} fontSize="11" fontWeight={600} fill={`var(--faixa-${f.nivel + 1})`}>
                  {f.nome}
                </text>
              )}
            </g>
          ))}
          {curva.marcas.map((m) => (
            <g key={m.valor}>
              <line x1={area.esquerda} x2={largura - area.direita} y1={m.y} y2={m.y} stroke="var(--borda)" />
              <text x={area.esquerda - 6} y={m.y + 4} fontSize="11" textAnchor="end" fill="var(--suave)">
                {m.valor}
              </text>
            </g>
          ))}
          {curva.divisorias.map((d) => (
            <g key={d.temporada}>
              <line x1={d.x} x2={d.x} y1={area.topo} y2={area.altura - area.base} stroke="var(--suave)" strokeDasharray="3 4" />
              <text x={d.x + 4} y={area.topo - 8} fontSize="11" fill="var(--suave)">
                T{d.temporada}
              </text>
            </g>
          ))}
          {curva.linhas.map((d, i) => (
            <path key={i} d={d} fill="none" stroke="var(--foreground)" strokeWidth="1.25" strokeOpacity="0.4" />
          ))}
          {circulos}
          {visivel && c && (
            <circle
              cx={c.x}
              cy={c.y}
              r={raio + 3}
              fill={p?.r ? COR_DO_RESULTADO[p.r] : "var(--suave)"}
              stroke="var(--foreground)"
              strokeWidth="2"
              pointerEvents="none"
              aria-hidden="true"
            />
          )}
          <text x={largura - area.direita} y={area.altura - 8} fontSize="11" textAnchor="end" fill="var(--suave)">
            {temporada ? "partidas da temporada, em ordem" : "partidas da série, em ordem"}
          </text>
        </svg>

        {visivel && p && c && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute z-10 w-max max-w-[16rem] rounded-xl border border-borda bg-card px-3 py-2 text-xs shadow-lg"
            style={{ left: c.x, top: c.y - 12, transform: `translate(${lado}, -100%)` }}
          >
            <p className="font-medium text-foreground">{onde(p, dados.titulos)}</p>
            <p className="mt-1 text-suave">
              Krikor <span className="text-foreground">{p.rk}</span> · contra {p.v}
              {p.ra !== null && ` (${p.ra})`}
            </p>
            <p className="mt-0.5">
              <span style={{ color: p.r ? COR_DO_RESULTADO[p.r] : "var(--suave)" }}>
                {p.r ? RESULTADO[p.r] : "Sem resultado"}
              </span>
              <span className="text-suave"> · {p.a}</span>
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
