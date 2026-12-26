import type { Metadata, Viewport } from "next";
import Link from "next/link";
import { Libre_Franklin, Newsreader, Playfair_Display, Special_Elite } from "next/font/google";
import { BotaoInstalar } from "@/components/BotaoInstalar";
import { BotaoDeSom } from "@/components/BotaoDeSom";
import { BuscaDoTopo } from "@/components/BuscaDoTopo";
import { LinkDaAba } from "@/components/LinkDaAba";
import { Logo } from "@/components/Logo";
import { MovimentoGlobal } from "@/components/MovimentoGlobal";
import { TrocaDePagina } from "@/components/TrocaDePagina";
import { RastreadorDeRota } from "@/components/RastreadorDeRota";
import { RegistrarServiceWorker } from "@/components/RegistrarServiceWorker";
import { RolagemSuave } from "@/components/RolagemSuave";
import { SomGlobal } from "@/components/SomGlobal";
import { Medicao } from "@/components/Medicao";
import { MenuCelular } from "@/components/MenuCelular";
import "./globals.css";
import { medicaoLigada } from "@/lib/medicao";
import { TEMPORADAS } from "@/lib/temporadas";

// Cara de jornal: manchete em Playfair, texto em Newsreader, dados e controles em Libre Franklin;
// a máquina de escrever fica só nos carimbos (caderno, número do episódio e do capítulo).
const playfair = Playfair_Display({
  variable: "--font-playfair",
  subsets: ["latin"],
  weight: ["700", "900"],
});

const newsreader = Newsreader({
  variable: "--font-newsreader",
  subsets: ["latin"],
});

const franklin = Libre_Franklin({
  variable: "--font-franklin",
  subsets: ["latin"],
});

const specialElite = Special_Elite({
  variable: "--font-special-elite",
  subsets: ["latin"],
  weight: "400",
});

const TITULO = "Guia SleepReRun (não oficial)";
const DESCRICAO =
  `Partidas da série SleepReRun do GM Krikor, temporadas 1 a ${TEMPORADAS.length}: busca por abertura, resultado e adversário, resumos dos episódios e o link de cada vídeo.`;

export const metadata: Metadata = {
  // Só a origem: os caminhos das imagens já trazem o basePath (/guia-sleeprun).
  metadataBase: new URL("https://gustavormborges.github.io"),
  title: { default: TITULO, template: "%s | Guia SleepReRun" },
  description: DESCRICAO,
  // Sem título e descrição fixos: cada página usa os seus no compartilhamento.
  openGraph: { locale: "pt_BR", type: "website" },
};

export const viewport: Viewport = {
  themeColor: "#0b1b32",
};

const LINKS = [
  { href: "/temporada/", rotulo: "Temporadas" },
  { href: "/aberturas/", rotulo: "Aberturas" },
  { href: "/conceitos/", rotulo: "Conceitos" },
  { href: "/minhas-partidas/", rotulo: "Minhas partidas" },
];

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="pt-BR"
      className={`${playfair.variable} ${newsreader.variable} ${franklin.variable} ${specialElite.variable} antialiased`}
    >
      <body className="flex min-h-dvh flex-col">
        <a
          href="#conteudo"
          className="sr-only rounded-sm bg-destaque font-semibold text-sobre-destaque focus:not-sr-only focus:px-4 focus:py-2 focus:fixed focus:top-3 focus:left-3 focus:z-30"
        >
          Pular para o conteúdo
        </a>
        {/* Antes de tudo: seus efeitos precisam rodar antes dos das páginas (ver VoltarDoEpisodio). */}
        <RastreadorDeRota />
        <header className="sticky top-0 z-20 border-b border-borda bg-background/90 backdrop-blur">
          <nav
            className="mx-auto flex w-full max-w-6xl items-center gap-x-3 px-4 py-3 md:gap-x-6"
            aria-label="Principal"
          >
            <Link href="/" className="flex min-h-11 shrink-0 items-center gap-2.5 font-display text-lg sm:text-xl">
              <Logo tamanho={30} />
              <span>
                <span className="hidden lg:inline">Guia </span>SleepReRun
              </span>
            </Link>
            <ul className="hidden min-w-0 flex-1 items-center justify-end gap-x-6 font-meta text-sm whitespace-nowrap text-suave lg:flex">
              {LINKS.map((l) => (
                <li key={l.href}>
                  <LinkDaAba href={l.href}>{l.rotulo}</LinkDaAba>
                </li>
              ))}
            </ul>
            <div className="hidden shrink-0 lg:block">
              <BuscaDoTopo />
            </div>
            <div className="ml-auto flex shrink-0 items-center gap-2 lg:ml-0">
              <div className="hidden lg:block">
                <BotaoDeSom />
              </div>
              <Link href="/busca/" aria-label="Buscar" className="inline-flex size-11 items-center justify-center lg:hidden">
                <svg viewBox="0 0 24 24" aria-hidden="true" className="size-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                  <circle cx="10.5" cy="10.5" r="6.5" />
                  <path d="m15.5 15.5 5 5" />
                </svg>
              </Link>
              <MenuCelular links={LINKS} />
            </div>
          </nav>
        </header>
        <main id="conteudo" className="mx-auto w-full max-w-6xl flex-1 px-4 pt-5 pb-10 sm:pt-10">{children}</main>
        <footer className="mt-20 border-t border-borda">
          <div className="mx-auto w-full max-w-6xl px-4 pt-12 pb-8">
              <nav aria-label="Rodapé" className="grid grid-cols-2 gap-x-8 font-meta text-sm sm:flex sm:flex-wrap">
                {[{ href: "/", rotulo: "Início" }, ...LINKS, { href: "/progresso/", rotulo: "Seu progresso" }, { href: "/revisao/", rotulo: "Sua revisão" }, { href: "/creditos/", rotulo: "Créditos" }].map((l) => (
                  <Link key={l.href} href={l.href} className="inline-flex min-h-11 items-center text-suave hover:text-destaque">
                    {l.rotulo}
                  </Link>
                ))}
                {/* Sem <Link>: com o endereço já em #medicao, ele não rolava de volta até a seção. */}
                <a href={`${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}/creditos/#medicao`} className="inline-flex min-h-11 items-center text-suave hover:text-destaque">
                  O que medimos
                </a>
                <a
                  href="https://github.com/GustavormBorges/guia-sleeprun/issues/new"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-11 items-center text-suave hover:text-destaque"
                >
                  Reportar erro
                </a>
              </nav>
            <div className="mt-8 flex flex-col gap-4 border-t border-borda pt-6 text-sm text-suave sm:flex-row sm:items-center sm:justify-between">
              <p>
                Projeto de fã, sem fins lucrativos. Os vídeos e as partidas são de GM Krikor Mekhitarian
                (SleepReRun).
              </p>
              <BotaoInstalar />
            </div>
          </div>
        </footer>
        <RegistrarServiceWorker />
        <RolagemSuave />
        <MovimentoGlobal />
        <TrocaDePagina />
        <SomGlobal />
        {medicaoLigada && <Medicao />}
      </body>
    </html>
  );
}
