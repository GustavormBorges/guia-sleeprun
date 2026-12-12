import type { Metadata, Viewport } from "next";
import Link from "next/link";
import { Fraunces, Geist, Geist_Mono } from "next/font/google";
import { BotaoDeTema } from "@/components/BotaoDeTema";
import { BotaoInstalar } from "@/components/BotaoInstalar";
import { Logo } from "@/components/Logo";
import { RastreadorDeRota } from "@/components/RastreadorDeRota";
import { RegistrarServiceWorker } from "@/components/RegistrarServiceWorker";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const fraunces = Fraunces({
  variable: "--font-fraunces",
  subsets: ["latin"],
});

const TITULO = "Guia SleepRun do GM Krikor";
const DESCRICAO =
  "Todas as partidas da série SleepRun do GM Krikor (SleepReRun), temporadas 1 a 7: busca por abertura, resultado e adversário, resumos dos episódios e o link de cada vídeo.";

export const metadata: Metadata = {
  metadataBase: new URL("https://gustavormborges.github.io/guia-sleeprun/"),
  title: { default: TITULO, template: "%s | Guia SleepRun" },
  description: DESCRICAO,
  openGraph: { title: TITULO, description: DESCRICAO, locale: "pt_BR", type: "website" },
};

/** Define o tema antes da primeira pintura (escolha salva ou preferência do sistema), sem piscar. */
const SCRIPT_DO_TEMA = `try{var t=localStorage.getItem("tema-guia-sleeprun");if(t!=="claro"&&t!=="escuro"){t=matchMedia("(prefers-color-scheme: light)").matches?"claro":"escuro"}document.documentElement.dataset.tema=t}catch(e){}`;

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f7f4ed" },
    { media: "(prefers-color-scheme: dark)", color: "#08121a" },
  ],
};

const LINKS = [
  { href: "/temporada/1/", rotulo: "Temporadas" },
  { href: "/curva/", rotulo: "Curva" },
  { href: "/aberturas/", rotulo: "Aberturas" },
  { href: "/conceitos/", rotulo: "Conceitos" },
  { href: "/busca/", rotulo: "Busca" },
  { href: "/falas/", rotulo: "Falas" },
  { href: "/creditos/", rotulo: "Créditos" },
];

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="pt-BR"
      suppressHydrationWarning
      className={`${geistSans.variable} ${geistMono.variable} ${fraunces.variable} h-full antialiased`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: SCRIPT_DO_TEMA }} />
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
            className="mx-auto flex w-full max-w-6xl flex-wrap items-center justify-between gap-x-6 gap-y-2 px-4 py-3"
            aria-label="Principal"
          >
            <Link href="/" className="flex items-center gap-2.5 font-display text-lg font-semibold">
              <Logo />
              Guia SleepRun
            </Link>
            <ul className="flex flex-wrap items-center gap-x-5 gap-y-1 text-sm text-suave">
              {LINKS.map((l) => (
                <li key={l.href}>
                  <Link href={l.href} className="hover:text-foreground">
                    {l.rotulo}
                  </Link>
                </li>
              ))}
              <li>
                <BotaoDeTema />
              </li>
            </ul>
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
      </body>
    </html>
  );
}
