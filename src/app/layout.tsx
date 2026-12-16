import type { Metadata, Viewport } from "next";
import Link from "next/link";
import { Archivo, JetBrains_Mono } from "next/font/google";
import { BotaoInstalar } from "@/components/BotaoInstalar";
import { BotaoDeSom } from "@/components/BotaoDeSom";
import { BuscaDoTopo } from "@/components/BuscaDoTopo";
import { Logo } from "@/components/Logo";
import { MovimentoGlobal } from "@/components/MovimentoGlobal";
import { RastreadorDeRota } from "@/components/RastreadorDeRota";
import { RegistrarServiceWorker } from "@/components/RegistrarServiceWorker";
import { RolagemSuave } from "@/components/RolagemSuave";
import { SomGlobal } from "@/components/SomGlobal";
import { MenuCelular } from "@/components/MenuCelular";
import { duracaoTotal } from "@/lib/splits";
import { formatarTimer } from "@/lib/timer";
import "./globals.css";

// Archivo com o eixo de largura: condensada nos títulos, normal no texto.
const archivo = Archivo({
  variable: "--font-archivo",
  subsets: ["latin"],
  axes: ["wdth"],
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-jetbrains-mono",
  subsets: ["latin"],
});

const TITULO = "Guia SleepReRun do GM Krikor";
const DESCRICAO =
  "Todas as partidas da série SleepReRun do GM Krikor, temporadas 1 a 7: busca por abertura, resultado e adversário, resumos dos episódios e o link de cada vídeo.";

export const metadata: Metadata = {
  metadataBase: new URL("https://gustavormborges.github.io/guia-sleeprun/"),
  title: { default: TITULO, template: "%s | Guia SleepReRun" },
  description: DESCRICAO,
  openGraph: { title: TITULO, description: DESCRICAO, locale: "pt_BR", type: "website" },
};

export const viewport: Viewport = {
  themeColor: "#0a0a0a",
};

const LINKS = [
  { href: "/temporada/", rotulo: "Temporadas" },
  { href: "/aberturas/", rotulo: "Aberturas" },
  { href: "/conceitos/", rotulo: "Conceitos" },
  { href: "/busca/", rotulo: "Busca" },
  { href: "/falas/", rotulo: "Falas" },
];

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="pt-BR"
      suppressHydrationWarning
      className={`${archivo.variable} ${jetbrainsMono.variable} h-full antialiased`}
    >
      <head>
        {/* Marca que o JS está ativo antes da primeira pintura (ver [data-intro] em globals.css). */}
        <script dangerouslySetInnerHTML={{ __html: 'document.documentElement.classList.add("js")' }} />
      </head>
      <body className="flex min-h-full flex-col">
        <a
          href="#conteudo"
          className="sr-only rounded-sm bg-destaque font-semibold text-sobre-destaque focus:not-sr-only focus:px-4 focus:py-2 focus:fixed focus:top-3 focus:left-3 focus:z-30"
        >
          Pular para o conteúdo
        </a>
        {/* Antes de tudo: seus efeitos precisam rodar antes dos das páginas (ver VoltarDoEpisodio). */}
        <RastreadorDeRota />
        <header className="sticky top-0 z-20 border-b border-borda bg-background/85 backdrop-blur">
          <nav
            className="mx-auto flex w-full max-w-6xl items-center gap-x-3 px-4 py-3 md:gap-x-6"
            aria-label="Principal"
          >
            <Link href="/" className="flex shrink-0 items-center gap-2.5 font-display text-xl sm:text-2xl">
              <Logo tamanho={36} />
              <span className="uppercase">Guia SleepReRun</span>
            </Link>
            <ul className="hidden min-w-0 flex-1 items-center justify-end gap-x-5 text-sm whitespace-nowrap text-suave md:flex">
              {LINKS.map((l) => (
                <li key={l.href}>
                  <Link href={l.href} className="hover:text-foreground">
                    {l.rotulo}
                  </Link>
                </li>
              ))}
            </ul>
            <div className="hidden shrink-0 md:block">
              <BuscaDoTopo />
            </div>
            <div className="ml-auto flex shrink-0 items-center gap-2 md:ml-0">
              <BotaoDeSom />
              <MenuCelular links={LINKS} />
            </div>
          </nav>
        </header>
        <main id="conteudo" className="mx-auto w-full max-w-6xl flex-1 px-4 py-10">{children}</main>
        <footer className="mt-16 border-t border-borda">
          <div className="mx-auto w-full max-w-6xl px-4 pt-12 pb-8">
            <div className="grid gap-10 md:grid-cols-[1fr_auto] md:items-end">
              <div>
                <p className="font-mono text-[11px] tracking-widest text-suave uppercase">Tempo de vídeo da série</p>
                <p className="font-mono text-[clamp(2rem,6vw,4rem)] leading-none text-destaque">
                  {formatarTimer(duracaoTotal())}
                </p>
              </div>
              <nav aria-label="Rodapé" className="grid grid-cols-2 gap-x-12 gap-y-2 font-mono text-sm sm:grid-cols-3">
                {[{ href: "/", rotulo: "Início" }, ...LINKS, { href: "/creditos/", rotulo: "Créditos" }].map((l) => (
                  <Link key={l.href} href={l.href} className="text-suave hover:text-destaque">
                    {l.rotulo}
                  </Link>
                ))}
              </nav>
            </div>
            <p
              aria-hidden="true"
              className="mt-12 font-display text-[min(12vw,9.5rem)] leading-[0.8] whitespace-nowrap uppercase"
            >
              Guia SleepReRun
            </p>
            <div className="mt-8 flex flex-col gap-4 border-t border-borda pt-6 text-sm text-suave sm:flex-row sm:items-center sm:justify-between">
              <p>
                Projeto de fã, sem fins lucrativos. Os vídeos e as partidas são de GM Krikor Mekhitarian
                (SleepReRun).{" "}
                <Link href="/creditos/" className="underline hover:text-foreground">
                  Ver créditos
                </Link>
              </p>
              <BotaoInstalar />
            </div>
          </div>
        </footer>
        <RegistrarServiceWorker />
        <RolagemSuave />
        <MovimentoGlobal />
        <SomGlobal />
      </body>
    </html>
  );
}
