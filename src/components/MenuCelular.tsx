"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { BotaoDeSom } from "./BotaoDeSom";
import { BuscaDoTopo } from "./BuscaDoTopo";

type LinkDoMenu = { href: string; rotulo: string };

/** Menu do celular: o botão ☰ abre uma tela com a busca, os links e o som. */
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
        className="flex h-11 items-center gap-2 rounded-sm px-2 font-meta text-sm"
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
          // A roda rola o painel, não a página de trás.
          data-lenis-prevent
          className="fixed inset-0 z-40 flex flex-col overflow-y-auto bg-background px-4 pt-3 pb-8"
        >
          <div className="mb-4 flex justify-end">
            <button
              type="button"
              onClick={() => setAberto(false)}
              className="flex h-11 items-center cursor-pointer rounded-sm px-2 font-meta text-sm"
            >
              Fechar ✕
            </button>
          </div>
          <div>
            <BuscaDoTopo atalho={false} />
          </div>
          <nav aria-label="Principal (celular)" className="mt-8 flex-1">
            <ul>
              <li>
                <Link
                  href="/"
                  onClick={() => setAberto(false)}
                  className="block border-b border-borda py-4 font-display text-2xl leading-none"
                >
                  Início
                </Link>
              </li>
              {links.map((l) => (
                <li key={l.href}>
                  <Link
                    href={l.href}
                    onClick={() => setAberto(false)}
                    aria-current={rota.startsWith(l.href) ? "page" : undefined}
                    className="block border-b border-borda py-4 font-display text-2xl leading-none aria-[current=page]:text-destaque"
                  >
                    {l.rotulo}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
          <div className="-ml-2">
            <BotaoDeSom />
          </div>
          <p className="mt-4 font-meta text-sm text-suave">Projeto de fã, gratuito e não oficial.</p>
        </div>,
          document.body,
        )}
    </div>
  );
}
