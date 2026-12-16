"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { BuscaDoTopo } from "./BuscaDoTopo";

type LinkDoMenu = { href: string; rotulo: string };

/** Menu do celular: o botão ☰ abre uma tela amarela com os links grandes e a busca. */
export function MenuCelular({ links }: { links: LinkDoMenu[] }) {
  const [aberto, setAberto] = useState(false);
  const rota = usePathname();
  const botao = useRef<HTMLButtonElement>(null);
  const painel = useRef<HTMLDivElement>(null);

  // Fecha ao trocar de página.
  const [rotaAnterior, setRotaAnterior] = useState(rota);
  if (rota !== rotaAnterior) {
    setRotaAnterior(rota);
    setAberto(false);
  }

  useEffect(() => {
    if (!aberto) return;
    const fechar = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setAberto(false);
        botao.current?.focus();
      }
    };
    document.documentElement.style.overflow = "hidden";
    painel.current?.querySelector<HTMLElement>("input")?.focus();
    window.addEventListener("keydown", fechar);
    return () => {
      document.documentElement.style.overflow = "";
      window.removeEventListener("keydown", fechar);
    };
  }, [aberto]);

  return (
    <div className="md:hidden">
      <button
        ref={botao}
        type="button"
        onClick={() => setAberto((a) => !a)}
        aria-expanded={aberto}
        aria-controls="menu-celular"
        className="flex h-10 items-center gap-2 rounded-sm border border-borda px-2.5 font-mono text-xs tracking-widest uppercase sm:px-3"
      >
        Menu ☰
      </button>
      {/* No <body>: o cabeçalho tem backdrop-blur, que prenderia um "fixed" dentro dele. */}
      {aberto &&
        createPortal(
        <div
          ref={painel}
          id="menu-celular"
          role="dialog"
          aria-modal="true"
          aria-label="Menu"
          className="fixed inset-0 z-40 flex flex-col overflow-y-auto bg-destaque px-5 pt-4 pb-8 text-sobre-destaque"
        >
          <div className="mb-6 flex justify-end">
            <button
              type="button"
              onClick={() => {
                setAberto(false);
                botao.current?.focus();
              }}
              className="flex h-10 items-center rounded-sm border border-sobre-destaque px-3 font-mono text-xs tracking-widest uppercase"
            >
              Fechar ✕
            </button>
          </div>
          <div className="[&_input]:border-sobre-destaque/30 [&_input]:bg-sobre-destaque [&_input]:text-foreground">
            <BuscaDoTopo atalho={false} />
          </div>
          <nav aria-label="Principal (celular)" className="mt-8 flex-1">
            <ul>
              <li>
                <Link href="/" className="block border-b border-sobre-destaque/20 py-2 font-display text-5xl uppercase">
                  Início
                </Link>
              </li>
              {links.map((l) => (
                <li key={l.href}>
                  <Link
                    href={l.href}
                    aria-current={rota === l.href ? "page" : undefined}
                    className="block border-b border-sobre-destaque/20 py-2 font-display text-5xl uppercase aria-[current=page]:underline"
                  >
                    {l.rotulo}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
          <p className="mt-8 font-mono text-[11px] tracking-widest uppercase opacity-70">SleepReRun · GM Krikor Mekhitarian</p>
        </div>,
          document.body,
        )}
    </div>
  );
}
