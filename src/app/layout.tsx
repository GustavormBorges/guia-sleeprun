import type { Metadata } from "next";
import Link from "next/link";
import { Fraunces, Geist, Geist_Mono } from "next/font/google";
import { Logo } from "@/components/Logo";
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

const LINKS = [
  { href: "/temporada/1/", rotulo: "Temporadas" },
  { href: "/aberturas/", rotulo: "Aberturas" },
  { href: "/busca/", rotulo: "Busca" },
  { href: "/creditos/", rotulo: "Créditos" },
];

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="pt-BR"
      className={`${geistSans.variable} ${geistMono.variable} ${fraunces.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col">
        <header className="sticky top-0 z-20 border-b border-borda bg-background/85 backdrop-blur">
          <nav
            className="mx-auto flex w-full max-w-6xl flex-wrap items-center justify-between gap-x-6 gap-y-2 px-4 py-3"
            aria-label="Principal"
          >
            <Link href="/" className="flex items-center gap-2.5 font-display text-lg font-semibold">
              <Logo />
              Guia SleepRun
            </Link>
            <ul className="flex items-center gap-5 text-sm text-suave">
              {LINKS.map((l) => (
                <li key={l.href}>
                  <Link href={l.href} className="hover:text-foreground">
                    {l.rotulo}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </header>
        <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-10">{children}</main>
        <footer className="border-t border-borda py-8 text-center text-sm text-suave">
          Projeto de fã, sem fins lucrativos. Os vídeos e as partidas são de GM Krikor
          Mekhitarian (SleepReRun).{" "}
          <Link href="/creditos/" className="underline hover:text-foreground">
            Ver créditos
          </Link>
        </footer>
      </body>
    </html>
  );
}
