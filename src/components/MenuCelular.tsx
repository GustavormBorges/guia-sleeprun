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
      if (e.key === "Escape") setAberto(false);
    };
    // O resto da página sai do Tab e do leitor de tela enquanto o menu cobre tudo.
    const atras = [...document.body.children].filter((el) => el !== painel.current && !el.hasAttribute("inert"));
    for (const el of atras) el.setAttribute("inert", "");
    const botaoDoMenu = botao.current;
    document.documentElement.style.overflow = "hidden";
    painel.current?.querySelector<HTMLElement>("input")?.focus();
    window.addEventListener("keydown", fechar);
    return () => {
      document.documentElement.style.overflow = "";
      for (const el of atras) el.removeAttribute("inert");
      botaoDoMenu?.focus({ preventScroll: true });
      window.removeEventListener("keydown", fechar);
    };
  }, [aberto]);

  return (
    <div className="lg:hidden">
      <button
        ref={botao}
        type="button"
        onClick={() => setAberto((a) => !a)}
        aria-expanded={aberto}
        aria-controls="menu-celular"
        className="flex h-11 items-center gap-2 rounded-sm border border-borda px-2.5 font-mono text-xs tracking-widest uppercase sm:px-3"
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
              onClick={() => setAberto(false)}
              className="flex h-11 items-center rounded-sm border border-sobre-destaque px-3 font-mono text-xs tracking-widest uppercase"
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
                <Link
                  href="/"
                  onClick={() => setAberto(false)}
                  className="block border-b border-sobre-destaque/20 py-2 font-display text-[clamp(2rem,12vw,3rem)] leading-none uppercase"
                >
                  Início
                </Link>
              </li>
              {links.map((l) => (
                <li key={l.href}>
                  <Link
                    href={l.href}
                    onClick={() => setAberto(false)}
                    aria-current={rota === l.href ? "page" : undefined}
                    className="block border-b border-sobre-destaque/20 py-2 font-display text-[clamp(2rem,12vw,3rem)] leading-none uppercase aria-[current=page]:underline"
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
