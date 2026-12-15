import type { Metadata, Viewport } from "next";
import Link from "next/link";
import { Archivo, JetBrains_Mono } from "next/font/google";
import { BotaoInstalar } from "@/components/BotaoInstalar";
import { BuscaDoTopo } from "@/components/BuscaDoTopo";
import { Logo } from "@/components/Logo";
import { MovimentoGlobal } from "@/components/MovimentoGlobal";
import { RastreadorDeRota } from "@/components/RastreadorDeRota";
import { RegistrarServiceWorker } from "@/components/RegistrarServiceWorker";
import { RolagemSuave } from "@/components/RolagemSuave";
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
          className="sr-only rounded-lg bg-destaque font-semibold text-sobre-destaque focus:not-sr-only focus:px-4 focus:py-2 focus:fixed focus:top-3 focus:left-3 focus:z-30"
        >
          Pular para o conteúdo
        </a>
        {/* Antes de tudo: seus efeitos precisam rodar antes dos das páginas (ver VoltarDoEpisodio). */}
        <RastreadorDeRota />
        <header className="sticky top-0 z-20 border-b border-borda bg-background/85 backdrop-blur">
          <nav
            className="mx-auto flex w-full max-w-6xl items-center gap-x-6 px-4 py-3"
            aria-label="Principal"
          >
            <Link href="/" className="flex shrink-0 items-center gap-3 font-display text-2xl">
              <Logo tamanho={40} />
              <span className="hidden uppercase sm:inline">Guia SleepReRun</span>
            </Link>
            <ul className="-my-2 flex min-w-0 flex-1 items-center gap-x-5 overflow-x-auto py-2 text-sm whitespace-nowrap text-suave sm:justify-end">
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
          </nav>
        </header>
        <main id="conteudo" className="mx-auto w-full max-w-6xl flex-1 px-4 py-10">{children}</main>
        <footer className="border-t border-borda py-8 text-center text-sm text-suave">
          <p>
            Projeto de fã, sem fins lucrativos. Os vídeos e as partidas são de GM Krikor
            Mekhitarian (SleepReRun).{" "}
            <Link href="/creditos/" className="underline hover:text-foreground">
              Ver créditos
            </Link>
          </p>
          <div className="mt-4 flex justify-center">
            <BotaoInstalar />
          </div>
        </footer>
        <RegistrarServiceWorker />
        <RolagemSuave />
        <MovimentoGlobal />
      </body>
    </html>
  );
}
