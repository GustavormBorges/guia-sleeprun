"use client";

import gsap from "gsap";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useLayoutEffect, useRef } from "react";
import { tocar } from "@/lib/som";

const BASE = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

const movimentoLiberado = () => matchMedia("(prefers-reduced-motion: no-preference)").matches;

/** Nome curto da página de destino, que vira a manchete da folha de jornal. */
function rotuloDa(rota: string): string {
  const partes = rota.split("/").filter(Boolean);
  if (partes.length === 0) return "Início";
  if (partes[0] === "temporada" && partes[1]) return partes[3] ? `T${partes[1]} · Ep ${partes[3]}` : `Temporada ${partes[1]}`;
  const nomes: Record<string, string> = {
    temporada: "Temporadas",
    aberturas: "Aberturas",
    conceitos: "Conceitos",
    busca: "Busca",
    creditos: "Créditos",
  };
  return nomes[partes[0]] ?? partes[0];
}

/** Destino interno de um clique em link, sem o basePath; null se o clique deve seguir normal. */
function destinoDoClique(e: MouseEvent): string | null {
  if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return null;
  const a = (e.target as Element | null)?.closest("a[href]");
  if (!(a instanceof HTMLAnchorElement) || (a.target && a.target !== "_self") || a.hasAttribute("download")) return null;
  const url = new URL(a.href, location.href);
  if (url.origin !== location.origin || !url.pathname.startsWith(`${BASE}/`)) return null;
  // Mesma página (âncora ou só filtros no endereço): sem folha.
  if (url.pathname === location.pathname) return null;
  return url.pathname.slice(BASE.length) + url.search + url.hash;
}

/**
 * Troca de página como uma folha de jornal virando: a folha entra pela direita e cobre a tela,
 * a página muda por baixo dela e a folha sai pela esquerda. Sem movimento para quem pede menos.
 */
export function TrocaDePagina() {
  const rota = usePathname();
  const roteador = useRouter();
  const folha = useRef<HTMLDivElement>(null);
  const manchete = useRef<HTMLParagraphElement>(null);
  const coberta = useRef(false);
  const ocupada = useRef(false);
  const primeira = useRef(true);
  const animacao = useRef<gsap.core.Timeline | null>(null);
  const reserva = useRef(0);

  // A folha sai pela esquerda, revelando a página nova.
  const revelar = (espera: number) => {
    const el = folha.current;
    if (!el) return;
    window.clearTimeout(reserva.current);
    animacao.current?.kill();
    animacao.current = gsap
      .timeline({
        onComplete: () => {
          coberta.current = false;
          ocupada.current = false;
        },
      })
      .to(el, { xPercent: -106, rotation: -3, duration: 0.6, ease: "power3.inOut" }, espera)
      .set(el, { display: "none" });
  };

  // Links internos: a folha cobre a tela primeiro e só então a página troca.
  useEffect(() => {
    const aoClicar = (e: MouseEvent) => {
      const destino = destinoDoClique(e);
      if (destino === null || !movimentoLiberado()) return;
      e.preventDefault();
      const el = folha.current;
      if (!el || ocupada.current) return;
      ocupada.current = true;
      if (manchete.current) manchete.current.textContent = rotuloDa(destino.split(/[?#]/)[0]);
      tocar("cortina");
      animacao.current?.kill();
      animacao.current = gsap
        .timeline()
        .set(el, { display: "flex", xPercent: 100, rotation: 4, transformOrigin: "0% 100%" })
        .to(el, { xPercent: 0, rotation: 0, duration: 0.45, ease: "power3.inOut" })
        .call(() => {
          coberta.current = true;
          roteador.push(destino);
          // Se a página não trocar (endereço igual, erro), a folha sai mesmo assim.
          reserva.current = window.setTimeout(() => revelar(0), 3000);
        });
    };
    document.addEventListener("click", aoClicar, true);
    return () => {
      document.removeEventListener("click", aoClicar, true);
      window.clearTimeout(reserva.current);
    };
  }, [roteador]);

  // Página nova pintada: a folha que já cobria sai. Voltar/avançar do navegador ou busca enviada
  // chegam sem a entrada, então a folha aparece já cobrindo e sai em seguida.
  useLayoutEffect(() => {
    if (primeira.current) {
      primeira.current = false;
      return;
    }
    const el = folha.current;
    if (!el || !movimentoLiberado()) return;
    if (coberta.current) {
      revelar(0.12);
      return;
    }
    if (manchete.current) manchete.current.textContent = rotuloDa(rota);
    tocar("cortina");
    ocupada.current = true;
    gsap.set(el, { display: "flex", xPercent: 0, rotation: 0, transformOrigin: "0% 100%" });
    revelar(0.3);
  }, [rota]);

  return (
    <div
      ref={folha}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-50 hidden flex-col bg-[#efe6cf] p-6 text-[#0b1b32] shadow-[0_0_80px_rgba(0,0,0,0.55)] sm:p-10"
    >
      <div className="flex items-baseline justify-between gap-4 border-b-[3px] border-current pb-2 font-mono text-xs tracking-widest uppercase sm:text-sm">
        <span>Guia SleepReRun</span>
        <span className="hidden sm:inline">Edição extra · Sete temporadas</span>
        <span>Nº 548</span>
      </div>
      <div className="mt-[3px] border-b border-current" />
      <p ref={manchete} className="mt-6 font-display text-[clamp(3rem,11vw,10rem)] leading-[0.9] sm:mt-10" />
      <div className="mt-6 h-px w-2/3 bg-current opacity-40 sm:mt-10" />
      {/* Colunas de texto do jornal, só como textura. */}
      <div className="mt-auto grid flex-1 grid-cols-2 gap-6 pt-8 opacity-25 sm:grid-cols-4">
        {[0, 1, 2, 3].map((i) => (
          <div
            key={i}
            className={`bg-[repeating-linear-gradient(to_bottom,currentColor_0_3px,transparent_3px_14px)] ${i > 1 ? "hidden sm:block" : ""}`}
          />
        ))}
      </div>
    </div>
  );
}
